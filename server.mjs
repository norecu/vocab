import http from "node:http";
import { randomUUID } from "node:crypto";
import next from "next";
import { WebSocketServer, WebSocket } from "ws";

const dev = process.env.NODE_ENV !== "production";
const hostname = process.env.HOSTNAME || "0.0.0.0";
const port = Number(process.env.PORT || 4006);
const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

await app.prepare();

const rooms = new Map();
const clients = new Map();

const send = (socket, payload) => {
  if (socket?.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify(payload));
  }
};

const broadcastRoom = (roomCode) => {
  const room = rooms.get(roomCode);
  if (!room) return;
  const players = [...room.players.values()].map((player) => ({
    id: player.id,
    name: player.name,
    role: player.role,
    ping: player.ping,
    score: player.score,
    ready: player.ready,
  }));
  for (const player of room.players.values()) {
    send(player.socket, { type: "room_state", room: roomCode, players });
  }
};

const broadcastPending = (roomCode) => {
  const room = rooms.get(roomCode);
  if (!room) return;
  const host = room.players.get(room.hostId);
  if (!host) return;
  const players = [...room.pending.values()].map((pending) => ({
    id: pending.id,
    name: pending.name,
    port: pending.port,
  }));
  send(host.socket, { type: "pending_join", players });
};

const removeClient = (socket) => {
  const client = clients.get(socket);
  if (!client) return;
  const room = rooms.get(client.room);
  if (room) {
    if (client.pending) {
      room.pending.delete(client.id);
      broadcastPending(client.room);
    }
    room.players.delete(client.id);
    if (room.hostId === client.id) {
      for (const player of room.players.values()) {
        send(player.socket, { type: "host_left" });
      }
      rooms.delete(client.room);
    } else {
      broadcastRoom(client.room);
    }
  }
  clients.delete(socket);
};

const server = http.createServer((request, response) => handle(request, response));
const wss = new WebSocketServer({ server, path: "/game-ws" });

wss.on("connection", (socket) => {
  socket.on("message", (raw) => {
    let message;
    try {
      message = JSON.parse(raw.toString());
    } catch {
      send(socket, { type: "error", message: "잘못된 메시지입니다." });
      return;
    }

    if (message.type === "request_join") {
      const roomCode = String(message.room || "VOCAB").toUpperCase().slice(0, 12);
      const room = rooms.get(roomCode);
      if (!room) {
        send(socket, { type: "error", message: "존재하지 않는 방입니다." });
        return;
      }
      if (room.status !== "lobby") {
        send(socket, { type: "error", message: "매치가 진행 중이라 새 참여자를 받을 수 없습니다." });
        return;
      }
      const id = randomUUID();
      const name = String(message.name || "플레이어").trim().slice(0, 20) || "플레이어";
      room.pending.set(id, {
        id,
        name,
        port: String(message.port || "4582"),
        socket,
      });
      clients.set(socket, { id, room: roomCode, pending: true });
      send(socket, { type: "join_requested", room: roomCode });
      broadcastPending(roomCode);
      return;
    }

    if (message.type === "join") {
      const roomCode = String(message.room || "VOCAB").toUpperCase().slice(0, 12);
      const name = String(message.name || "플레이어").trim().slice(0, 20) || "플레이어";
      const role = message.role === "host" ? "host" : "player";
      const id = randomUUID();

      let room = rooms.get(roomCode);
      if (!room) {
        if (role !== "host") {
          send(socket, { type: "error", message: "존재하지 않는 방입니다." });
          return;
        }
        room = { code: roomCode, hostId: id, players: new Map(), pending: new Map(), status: "lobby", settings: { duration: 60, questionCount: 10 } };
        rooms.set(roomCode, room);
      }

      if (role === "host" && room.hostId !== id) {
        send(socket, { type: "error", message: "이미 호스트가 있는 방입니다." });
        return;
      }

      room.players.set(id, { id, name, role, ping: null, score: 0, ready: role === "host", socket });
      clients.set(socket, { id, room: roomCode });
      send(socket, { type: "joined", room: roomCode, id, role });
      broadcastRoom(roomCode);
      return;
    }

    const client = clients.get(socket);
    if (!client) return;
    const room = rooms.get(client.room);
    if (!room) return;

    if (client.pending) {
      if (message.type === "accept_invitation") {
        const pending = room.pending.get(client.id);
        if (!pending) return;
        room.pending.delete(client.id);
        room.players.set(client.id, {
          id: client.id,
          name: pending.name,
          role: "player",
          ping: null,
          score: 0,
          ready: false,
          socket,
        });
        clients.set(socket, { id: client.id, room: client.room, pending: false });
        send(socket, { type: "joined", room: client.room, id: client.id, role: "player" });
        broadcastRoom(client.room);
        broadcastPending(client.room);
      }
      if (message.type === "reject_join") {
        room.pending.delete(client.id);
        send(socket, { type: "join_declined", message: "참여가 취소되었습니다." });
        broadcastPending(client.room);
      }
      return;
    }

    const player = room.players.get(client.id);
    if (!player) return;

    if (message.type === "approve_join" && player.role === "host") {
      const pending = room.pending.get(String(message.playerId));
      if (pending) {
        send(pending.socket, {
          type: "invitation",
          room: client.room,
          hostName: player.name,
        });
      }
      return;
    }

    if (message.type === "reject_join" && player.role === "host") {
      const pending = room.pending.get(String(message.playerId));
      if (pending) {
        send(pending.socket, { type: "join_declined", message: "호스트가 참여 요청을 거절했습니다." });
        room.pending.delete(String(message.playerId));
        broadcastPending(client.room);
      }
      return;
    }

    if (message.type === "ping") {
      send(socket, { type: "pong", nonce: message.nonce });
      return;
    }

    if (message.type === "ping_sample") {
      const sample = Number(message.ms);
      if (Number.isFinite(sample) && sample >= 0) {
        player.ping = player.ping === null
          ? Math.round(sample)
          : Math.round(player.ping * 0.7 + sample * 0.3);
        broadcastRoom(client.room);
      }
      return;
    }

    if (message.type === "player_ready") {
      player.ready = Boolean(message.ready);
      broadcastRoom(client.room);
      return;
    }

    if (message.type === "kick_player" && player.role === "host") {
      const target = room.players.get(String(message.playerId));
      if (target && target.role !== "host") {
        send(target.socket, { type: "kicked", message: "호스트가 대기실에서 내보냈습니다." });
        room.players.delete(target.id);
        clients.delete(target.socket);
        try {
          target.socket.close();
        } catch {}
        broadcastRoom(client.room);
      }
      return;
    }

    if (message.type === "host_action" && player.role === "host") {
      const payload = { ...message.payload, type: message.payload?.type };
      if (payload.type === "match_start") {
        room.status = "playing";
        for (const participant of room.players.values()) participant.score = 0;
        broadcastRoom(client.room);
      }
      if (payload.type === "lobby_return") {
        room.status = "lobby";
        for (const participant of room.players.values()) {
          participant.score = 0;
          participant.ready = participant.role === "host";
        }
        broadcastRoom(client.room);
      }
      if (payload.type === "lobby_config") {
        room.settings = {
          duration: Number(payload.duration),
          questionCount: Number(payload.questionCount),
        };
      }
      for (const target of room.players.values()) send(target.socket, payload);
      return;
    }

    if (message.type === "player_action") {
      const host = room.players.get(room.hostId);
      if (host) send(host.socket, {
        type: "player_action",
        playerId: player.id,
        playerName: player.name,
        payload: message.payload,
      });
      return;
    }
  });

  socket.on("close", () => removeClient(socket));
  socket.on("error", () => removeClient(socket));
});

setInterval(() => {
  for (const socket of wss.clients) {
    send(socket, { type: "ping", nonce: Date.now() });
  }
}, 2000);

server.listen(port, hostname, () => {
  console.log(`Vocab realtime server listening on http://${hostname}:${port}`);
});
