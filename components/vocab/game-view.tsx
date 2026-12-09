"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, BookOpenText, Check, Flame, Gamepad2, RotateCcw, Shuffle, Sparkles, TextQuote, Trophy, Users, Wifi, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import { useVocab } from "@/lib/vocab-store";
import { meaningText, type Word } from "@/lib/words";
import { PageHeading } from "./page-heading";
import { SetPicker } from "./set-picker";
import { WordModal } from "./word-modal";

type Mode = "scramble" | "context";
type Phase = "ready" | "playing" | "done";
type Difficulty = "easy" | "medium" | "hard";
type Question = { word: Word; options: Word[]; letters: string[]; difficulty: Difficulty; points: number };
type MultiplayerPlayer = { id: string; name: string; role: "host" | "player"; ping: number | null; score: number; ready: boolean };

const ROUND_SIZE = 10;
const HIGH_SCORE_KEY = "vocab-game-high-scores";

const difficultyMeta: Record<Difficulty, { label: string; base: number }> = {
  easy: { label: "쉬움", base: 100 },
  medium: { label: "보통", base: 150 },
  hard: { label: "어려움", base: 220 },
};

const modes: { id: Mode; label: string; hint: string }[] = [
  { id: "scramble", label: "글자 복원", hint: "흩어진 철자를 단어로 조립하세요" },
  { id: "context", label: "문맥 추리", hint: "예문 속 빈칸을 단어로 채우세요" },
];

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function getDifficulty(word: Word): Difficulty {
  const length = word.word.replace(/[^a-z]/gi, "").length;
  if (length <= 6) return "easy";
  if (length <= 9) return "medium";
  return "hard";
}

function buildQuestions(pool: Word[], everyWord: Word[], mode: Mode, count = ROUND_SIZE): Question[] {
  const text = (word: Word) => word.word;
  return shuffle(pool)
    .slice(0, Math.min(Math.max(count, 1), pool.length))
    .map((word) => {
      const distractors = shuffle(everyWord.filter((item) => text(item) !== text(word))).slice(0, 3);
      const letters = shuffle(word.word.toLowerCase().split(""));
      const difficulty = getDifficulty(word);
      const modeBonus = mode === "scramble" ? 1.2 : 1;
      const points = Math.round(difficultyMeta[difficulty].base * modeBonus);
      return { word, options: shuffle([word, ...distractors]), letters, difficulty, points };
    });
}

export function GameView({ initialSetId }: { initialSetId?: string }) {
  const { sets, words, knownIds, toggleKnown, getSetWords } = useVocab();
  const [setId, setSetId] = useState<string | undefined>(() => sets.find((set) => set.id === initialSetId)?.id ?? sets[0]?.id);
  const [mode, setMode] = useState<Mode>("scramble");
  const [phase, setPhase] = useState<Phase>("ready");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [index, setIndex] = useState(0);
  const [pickedId, setPickedId] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [missed, setMissed] = useState<Word[]>([]);
  const [selectedWord, setSelectedWord] = useState<Word>();
  const [highScores, setHighScores] = useState<Record<string, number>>({});
  const [personalBestAtStart, setPersonalBestAtStart] = useState(0);
  const mpEnabled = true;
  const [mpRole, setMpRole] = useState<"host" | "player">("host");
  const [mpName, setMpName] = useState("플레이어");
  const [mpRoom, setMpRoom] = useState("VOCAB");
  const [mpHostAddress, setMpHostAddress] = useState("");
  const [mpStatus, setMpStatus] = useState("대기 중");
  const [mpPlayers, setMpPlayers] = useState<MultiplayerPlayer[]>([]);
  const [mpSocket, setMpSocket] = useState<WebSocket | null>(null);
  const [mpTime, setMpTime] = useState(60);
  const [mpQuestionCount, setMpQuestionCount] = useState(10);
  const [mpDuration, setMpDuration] = useState(60);
  const [mpReady, setMpReady] = useState(false);
  const [mpPending, setMpPending] = useState<{ id: string; name: string; port: string }[]>([]);
  const [mpInvitation, setMpInvitation] = useState<{ room: string; hostName: string } | null>(null);
  const mpClientId = useRef("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(HIGH_SCORE_KEY);
      if (saved) setHighScores(JSON.parse(saved));
    } catch {
      setHighScores({});
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const isHostPort = window.location.port === "" || window.location.port === "4006";
    setMpRole(isHostPort ? "host" : "player");
    const hostname = window.location.hostname;
    setMpHostAddress(`ws://${hostname}:4006/game-ws`);
  }, []);

  const connectMultiplayer = () => {
    mpSocket?.close();
    const url = mpRole === "host"
      ? `${window.location.protocol === "https:" ? "wss:" : "ws:"}//${window.location.host}/game-ws`
      : mpHostAddress;
    const socket = new WebSocket(url);
    setMpStatus("방에 연결 중...");
    socket.onopen = () => {
      socket.send(JSON.stringify(
        mpRole === "host"
          ? { type: "join", room: mpRoom, name: mpName, role: "host" }
          : { type: "request_join", room: mpRoom, name: mpName, port: window.location.port || "4582" },
      ));
    };
    socket.onmessage = (event) => {
      let message;
      try {
        message = JSON.parse(event.data);
      } catch {
        return;
      }
      if (message.type === "ping") {
        const sentAt = Number(message.nonce);
        if (Number.isFinite(sentAt)) {
          socket.send(JSON.stringify({ type: "ping_sample", ms: Math.max(Date.now() - sentAt, 0) }));
        }
        return;
      }
      if (message.type === "joined") {
        mpClientId.current = message.id;
        setMpStatus(mpRole === "host" ? "호스트 방이 열렸습니다." : "방에 입장했습니다.");
      }
      if (message.type === "join_requested") {
        setMpStatus("호스트의 초대를 기다리는 중입니다.");
      }
      if (message.type === "pending_join") {
        setMpPending(message.players);
      }
      if (message.type === "invitation") {
        setMpInvitation({ room: message.room, hostName: message.hostName });
        setMpStatus("호스트가 참여를 요청했습니다.");
      }
      if (message.type === "room_state") {
        setMpPlayers(message.players);
        const me = message.players.find((player: MultiplayerPlayer) => player.id === mpClientId.current);
        if (me) setMpReady(me.ready);
      }
      if (message.type === "lobby_config") {
        if (Number.isFinite(message.duration)) setMpDuration(message.duration);
        if (Number.isFinite(message.questionCount)) setMpQuestionCount(message.questionCount);
      }
      if (message.type === "match_start") {
        setQuestions(message.questions);
        setMode(message.mode);
        setIndex(0);
        setPickedId(null);
        setScore(0);
        setStreak(0);
        setBestStreak(0);
        setMissed([]);
        setMpTime(message.duration);
        setPhase("playing");
      }
      if (message.type === "match_tick") setMpTime(message.time);
      if (message.type === "match_finished") {
        setPhase("done");
        setMpTime(0);
        setMpPlayers(message.players);
      }
      if (message.type === "lobby_return") {
        setPhase("ready");
        setMpPlayers(message.players);
        setMpReady(false);
      }
      if (message.type === "match_score") setMpPlayers(message.players);
      if (message.type === "player_action" && mpRole === "host") {
        setMpPlayers((previous) => {
          const next = previous.map((player) =>
            player.id === message.playerId
              ? { ...player, score: player.score + Number(message.payload?.points || 0) }
              : player,
          );
          socket.send(JSON.stringify({
            type: "host_action",
            payload: { type: "match_score", players: next },
          }));
          return next;
        });
      }
      if (message.type === "host_left") {
        setMpStatus("호스트 연결이 종료되었습니다.");
        setPhase("ready");
      }
      if (message.type === "kicked") {
        setMpStatus(message.message);
        setPhase("ready");
        mpSocket?.close();
      }
      if (message.type === "error") setMpStatus(message.message);
    };
    socket.onerror = () => setMpStatus("호스트에 연결할 수 없습니다.");
    socket.onclose = () => setMpStatus((status) => status === "대기 중" ? status : "연결이 종료되었습니다.");
    setMpSocket(socket);
  };

  const syncLobbyConfig = (duration: number, questionCount: number) => {
    setMpDuration(duration);
    setMpQuestionCount(questionCount);
    if (mpRole === "host" && mpSocket) {
      mpSocket.send(JSON.stringify({
        type: "host_action",
        payload: {
          type: "lobby_config",
          duration,
          questionCount,
        },
      }));
    }
  };

  const toggleReady = () => {
    const ready = !mpReady;
    setMpReady(ready);
    mpSocket?.send(JSON.stringify({ type: "player_ready", ready }));
  };

  const kickPlayer = (playerId: string) => {
    if (mpRole !== "host") return;
    mpSocket?.send(JSON.stringify({ type: "kick_player", playerId }));
  };

  const copyRoomCode = async () => {
    try {
      await navigator.clipboard.writeText(mpRoom);
      setMpStatus(`방 코드 ${mpRoom}를 복사했습니다.`);
    } catch {
      setMpStatus(`방 코드: ${mpRoom}`);
    }
  };

  const approvePendingPlayer = (playerId: string) => {
    mpSocket?.send(JSON.stringify({ type: "approve_join", playerId }));
  };

  const rejectPendingPlayer = (playerId: string) => {
    mpSocket?.send(JSON.stringify({ type: "reject_join", playerId }));
  };

  const acceptInvitation = () => {
    mpSocket?.send(JSON.stringify({ type: "accept_invitation" }));
  };

  const declineInvitation = () => {
    mpSocket?.send(JSON.stringify({ type: "reject_join" }));
    setMpInvitation(null);
  };

  const currentSet = sets.find((set) => set.id === setId) ?? sets[0];
  const poolSize = currentSet ? currentSet.wordIds.length : 0;
  const scoreKey = currentSet ? `${currentSet.id}:${mode}` : "";
  const personalBest = highScores[scoreKey] ?? 0;

  useEffect(() => {
    if (phase !== "done" || !scoreKey) return;
    setHighScores((previous) => {
      if (score <= (previous[scoreKey] ?? 0)) return previous;
      const next = { ...previous, [scoreKey]: score };
      try {
        localStorage.setItem(HIGH_SCORE_KEY, JSON.stringify(next));
      } catch {
        // 점수 저장이 차단돼도 이번 게임은 계속 진행됩니다.
      }
      return next;
    });
  }, [phase, score, scoreKey]);

  useEffect(() => {
    if (!mpEnabled || mpRole !== "host" || phase !== "playing" || !mpSocket) return;
    const timer = window.setInterval(() => {
      setMpTime((previous) => {
        if (previous <= 1) {
          window.clearInterval(timer);
          setPhase("done");
          setMpPlayers((players) => {
            const ranked = [...players].sort((a, b) => b.score - a.score);
            mpSocket.send(JSON.stringify({
              type: "host_action",
              payload: { type: "match_finished", players: ranked },
            }));
            return ranked;
          });
          return 0;
        }
        mpSocket.send(JSON.stringify({
          type: "host_action",
          payload: { type: "match_tick", time: previous - 1 },
        }));
        return previous - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [mpEnabled, mpRole, phase, mpSocket]);

  const start = () => {
    if (!currentSet) return;
    const round = buildQuestions(getSetWords(currentSet.id), words, mode);
    if (round.length === 0) return;
    setQuestions(round);
    setIndex(0);
    setPickedId(null);
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setMissed([]);
    setPersonalBestAtStart(personalBest);
    setPhase("playing");
  };

  const startMultiplayerMatch = () => {
    if (!currentSet || mpRole !== "host") return;
    if (mpPlayers.length < 2) {
      setMpStatus("최소 2명이 필요합니다.");
      return;
    }
    const notReady = mpPlayers.filter((player) => player.role !== "host" && !player.ready);
    if (notReady.length > 0) {
      setMpStatus(`${notReady.map((player) => player.name).join(", ")} 님이 준비되지 않았습니다.`);
      return;
    }
    const round = buildQuestions(getSetWords(currentSet.id), words, mode, mpQuestionCount);
    if (round.length === 0) return;
    setQuestions(round);
    setIndex(0);
    setPickedId(null);
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setMissed([]);
    setMpTime(mpDuration);
    setPhase("playing");
    mpSocket?.send(JSON.stringify({
      type: "host_action",
      payload: {
        type: "match_start",
        duration: mpDuration,
        mode,
        questions: round,
        questionCount: mpQuestionCount,
      },
    }));
  };

  const pick = (option: Word) => {
    if (pickedId !== null) return;
    const question = questions[index];
    setPickedId(option.id);
    if (option.id === question.word.id) {
      const nextStreak = streak + 1;
      const streakBonus = nextStreak >= 3 ? (nextStreak - 2) * 25 : 0;
      const earned = question.points + streakBonus;
      setScore((value) => value + earned);
      if (mpEnabled && mpSocket) {
        if (mpRole === "player") {
          mpSocket.send(JSON.stringify({
            type: "player_action",
            payload: { correct: true, points: earned, streak: nextStreak },
          }));
        } else {
          setMpPlayers((previous) => {
            const next = previous.map((player) =>
              player.id === mpClientId.current
                ? { ...player, score: player.score + earned }
                : player,
            );
            mpSocket.send(JSON.stringify({
              type: "host_action",
              payload: { type: "match_score", players: next },
            }));
            return next;
          });
        }
      }
      setStreak(nextStreak);
      setBestStreak((value) => Math.max(value, nextStreak));
    } else {
      setStreak(0);
      setMissed((previous) => [...previous, question.word]);
    }
  };

  const next = () => {
    if (index + 1 >= questions.length) {
      if (mpEnabled) {
        setIndex(0);
        setPickedId(null);
        setQuestions((previous) => [...shuffle(previous)]);
        return;
      }
      setPhase("done");
      return;
    }
    setIndex((value) => value + 1);
    setPickedId(null);
  };

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-6 py-10 sm:py-14">
      <PageHeading eyebrow="WORD EXPEDITION" title="단어 탐험대" description="기억을 추적하고, 뜻을 해독하고, 문맥을 지켜 단어 섬을 완주하세요." />

      {sets.length === 0 || !currentSet ? (
        <p className="rounded-2xl border border-dashed border-border py-20 text-center text-sm text-muted-foreground">게임을 하려면 먼저 단어 세트를 만들어 주세요.</p>
      ) : phase === "ready" ? (
        <section aria-label="게임 설정" className="flex flex-col gap-8">
          <div className="flex flex-col gap-3">
            <h2 className="font-serif text-lg font-semibold">세트</h2>
            <SetPicker sets={sets} value={currentSet.id} onChange={setSetId} />
          </div>

          <div className="flex flex-col gap-4 rounded-3xl border border-border bg-card p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="size-5 text-primary" aria-hidden="true" />
                <h2 className="font-serif text-lg font-semibold">실시간 대결</h2>
              </div>
              <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium">
                {mpRole === "host" ? "호스트 포트 :4006" : "플레이어 포트 :4582"}
              </span>
            </div>

            {mpEnabled && (
              <div className="grid gap-3 md:grid-cols-[1fr_1fr_auto]">
                <label className="flex flex-col gap-1 text-xs text-muted-foreground">
                  닉네임
                  <input value={mpName} onChange={(event) => setMpName(event.target.value)} className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-foreground" />
                </label>
                {mpRole === "host" ? (
                  <label className="flex flex-col gap-1 text-xs text-muted-foreground">
                    방 코드
                    <span className="flex h-10 items-center gap-2">
                      <input value={mpRoom} onChange={(event) => setMpRoom(event.target.value.toUpperCase())} className="h-10 min-w-0 flex-1 rounded-xl border border-border bg-background px-3 text-sm uppercase text-foreground" />
                      {mpSocket && (
                        <button type="button" onClick={copyRoomCode} className="h-10 shrink-0 rounded-xl border border-border px-3 text-xs font-medium">복사</button>
                      )}
                    </span>
                  </label>
                ) : (
                  <div className="flex flex-col gap-1 text-xs text-muted-foreground">
                    호스트 주소
                    <input value={mpHostAddress} onChange={(event) => setMpHostAddress(event.target.value)} className="h-10 rounded-xl border border-border bg-background px-3 text-sm text-foreground" />
                  </div>
                )}
                <button type="button" onClick={connectMultiplayer} className="h-10 self-end rounded-xl bg-foreground px-5 text-sm font-medium text-background">
                  {mpRole === "host" ? "대기실 열기" : "호스트에 참여 요청"}
                </button>
              </div>
            )}

            {mpEnabled && mpRole === "host" && (
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4">
                  <p className="text-xs font-medium text-muted-foreground">호스트 포트</p>
                  <p className="mt-1 font-serif text-xl font-bold">:4006</p>
                </div>
                <div className="rounded-2xl border border-border bg-background p-4">
                  <p className="text-xs font-medium text-muted-foreground">플레이어 접속 포트</p>
                  <p className="mt-1 font-serif text-xl font-bold">:4582</p>
                </div>
              </div>
            )}

            {mpEnabled && mpRole === "host" && mpPending.length > 0 && (
              <div className="flex flex-col gap-2 rounded-2xl border border-primary/20 bg-primary/5 p-4">
                <h3 className="text-sm font-semibold">참여 요청</h3>
                {mpPending.map((pending) => (
                  <div key={pending.id} className="flex items-center justify-between gap-3 rounded-xl bg-card px-3 py-2">
                    <span className="text-sm">
                      {pending.name}
                      <span className="ml-2 text-xs text-muted-foreground">:{pending.port}</span>
                    </span>
                    <span className="flex gap-2">
                      <button type="button" onClick={() => rejectPendingPlayer(pending.id)} className="h-8 rounded-lg border border-border px-3 text-xs">거절</button>
                      <button type="button" onClick={() => approvePendingPlayer(pending.id)} className="h-8 rounded-lg bg-primary px-3 text-xs font-medium text-primary-foreground">초대하기</button>
                    </span>
                  </div>
                ))}
              </div>
            )}

            {mpEnabled && mpRole === "player" && mpInvitation && (
              <div className="flex items-center justify-between gap-4 rounded-2xl border border-primary/30 bg-primary/5 p-4">
                <div>
                  <p className="font-medium">{mpInvitation.hostName} 호스트의 초대</p>
                  <p className="text-xs text-muted-foreground">방 {mpInvitation.room}에 참여할까요?</p>
                </div>
                <span className="flex gap-2">
                  <button type="button" onClick={declineInvitation} className="h-9 rounded-lg border border-border px-4 text-sm">취소</button>
                  <button type="button" onClick={acceptInvitation} className="h-9 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground">OK</button>
                </span>
              </div>
            )}

            {mpEnabled && mpSocket && (
              <div className="grid gap-3 rounded-2xl border border-border bg-background p-4 sm:grid-cols-3">
                <label className="flex flex-col gap-1 text-xs text-muted-foreground">
                  제한 시간(초)
                  <input
                    type="number"
                    min={15}
                    max={600}
                    value={mpDuration}
                    disabled={mpRole !== "host"}
                    onChange={(event) => syncLobbyConfig(Math.min(600, Math.max(15, Number(event.target.value) || 15)), mpQuestionCount)}
                    className="h-10 rounded-xl border border-border bg-card px-3 text-sm text-foreground disabled:opacity-60"
                  />
                </label>
                <label className="flex flex-col gap-1 text-xs text-muted-foreground">
                  문제 수
                  <input
                    type="number"
                    min={1}
                    max={poolSize}
                    value={mpQuestionCount}
                    disabled={mpRole !== "host"}
                    onChange={(event) => syncLobbyConfig(mpDuration, Math.min(poolSize, Math.max(1, Number(event.target.value) || 1)))}
                    className="h-10 rounded-xl border border-border bg-card px-3 text-sm text-foreground disabled:opacity-60"
                  />
                </label>
                {mpRole === "player" ? (
                  <button type="button" onClick={toggleReady} className={cn("h-10 self-end rounded-xl text-sm font-medium", mpReady ? "bg-accent text-accent-foreground" : "bg-primary text-primary-foreground")}>
                    {mpReady ? "준비 취소" : "준비 완료"}
                  </button>
                ) : (
                  <div className="flex h-10 self-end items-center justify-center rounded-xl bg-secondary text-xs font-medium">
                    참가자 준비 대기
                  </div>
                )}
              </div>
            )}

            {mpEnabled && mpPlayers.length > 0 && (
              <div className="grid gap-2 sm:grid-cols-2">
                {mpPlayers.map((player) => (
                  <div key={player.id} className="flex items-center justify-between rounded-xl border border-border px-3 py-2 text-sm">
                    <span>
                      {player.name} {player.role === "host" ? "· 호스트" : ""}
                      {player.role !== "host" && (
                        <span className={cn("ml-2 rounded-full px-2 py-0.5 text-[10px]", player.ready ? "bg-accent text-accent-foreground" : "bg-secondary text-muted-foreground")}>
                          {player.ready ? "준비" : "대기"}
                        </span>
                      )}
                    </span>
                    <span className="flex items-center gap-2 text-xs text-muted-foreground">
                      {player.ping == null ? "PING -" : `${player.ping}ms`} · {player.score.toLocaleString()}점
                      {mpRole === "host" && player.role !== "host" && (
                        <button type="button" onClick={() => kickPlayer(player.id)} className="rounded-md border border-destructive/30 px-2 py-1 text-destructive">
                          내보내기
                        </button>
                      )}
                    </span>
                  </div>
                ))}
              </div>
            )}
            {mpEnabled && <p role="status" className="text-xs text-muted-foreground">{mpStatus}</p>}
          </div>

          <div className="flex flex-col gap-3">
            <div className="flex items-end justify-between">
              <h2 className="font-serif text-lg font-semibold">오늘의 작전</h2>
              <span className="text-xs text-muted-foreground">하나를 선택하세요</span>
            </div>
            <div role="group" aria-label="게임 방식" className="grid gap-3 md:grid-cols-2">
              {modes.map((item) => {
                const Icon = item.id === "scramble" ? Shuffle : BookOpenText;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setMode(item.id)}
                    aria-pressed={mode === item.id}
                    className={cn(
                      "group relative flex min-h-36 flex-col justify-between overflow-hidden rounded-3xl border p-5 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                      mode === item.id
                        ? "border-primary/50 bg-primary text-primary-foreground shadow-[0_20px_40px_-24px_oklch(0.55_0.15_38/0.8)]"
                        : "border-border bg-card hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lg",
                    )}
                  >
                    <span className="relative flex h-12 items-center">
                    {item.id === "scramble" ? (
                        <span className="flex gap-1">
                          {[0, 1, 2].map((tile) => (
                            <span
                              key={tile}
                              className={cn(
                                "flex size-9 items-center justify-center rounded-lg text-xs font-black shadow-sm animate-[tile-bounce_1.8s_ease-in-out_infinite]",
                                mode === item.id ? "bg-primary-foreground/20" : "bg-secondary",
                              )}
                              style={{ animationDelay: `${tile * 140}ms` }}
                            >
                              {["A", "B", "C"][tile]}
                            </span>
                          ))}
                        </span>
                      ) : (
                        <span className={cn("relative h-12 w-14 rounded-lg border p-2", mode === item.id ? "border-primary-foreground/30" : "border-primary/20")}>
                          <span className="absolute left-2 top-2 h-1 w-9 rounded-full bg-current/35" />
                          <span className="absolute left-2 top-5 h-1 w-7 rounded-full bg-current/20" />
                          <TextQuote className="absolute bottom-1.5 right-1.5 size-4" aria-hidden="true" />
                        </span>
                      )}
                    </span>
                    <span className="mt-5">
                      <span className="block font-serif text-lg font-semibold">{item.label}</span>
                      <span className={cn("mt-1 block text-sm", mode === item.id ? "text-primary-foreground/75" : "text-muted-foreground")}>{item.hint}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-border pt-6">
            <div className="flex flex-col gap-1">
              <p className="text-sm text-muted-foreground tabular-nums">
                {Math.min(ROUND_SIZE, poolSize)}문제 · {currentSet.name}
              </p>
              <p className="flex items-center gap-1.5 text-xs font-medium text-primary">
                <Trophy className="size-3.5" aria-hidden="true" />
                나의 최고점 {personalBest.toLocaleString()}점
              </p>
            </div>
            <button
              type="button"
              onClick={mpEnabled && mpRole === "host" ? startMultiplayerMatch : start}
              disabled={poolSize === 0 || (mpEnabled && mpRole === "player")}
              className="flex h-12 items-center gap-2 rounded-full bg-primary px-7 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Gamepad2 className="size-4" aria-hidden="true" />
              {mpEnabled && mpRole === "host" ? "경쟁 시작" : mpEnabled ? "호스트 시작 대기" : "게임 시작"}
            </button>
          </div>
        </section>
      ) : phase === "playing" ? (
        <PlayingScreen question={questions[index]} mode={mode} index={index} total={questions.length} score={score} personalBest={personalBestAtStart} mpTime={mpEnabled ? mpTime : null} mpPlayers={mpEnabled ? mpPlayers : []} streak={streak} pickedId={pickedId} onPick={pick} onNext={next} />
      ) : (
        <section aria-label="게임 결과" className="flex flex-col gap-8">
          <div className="flex flex-col items-center gap-4 rounded-3xl border border-border bg-card px-8 py-12 text-center shadow-[0_24px_48px_-28px_oklch(0.4_0.08_50/0.35)]">
            <Trophy className="size-7 text-primary" aria-hidden="true" />
            <p className="font-serif text-6xl font-bold tabular-nums">
              {score.toLocaleString()}
              <span className="text-2xl font-normal text-muted-foreground">점</span>
            </p>
            {score > personalBestAtStart ? (
              <p className="rounded-full bg-primary px-4 py-1.5 text-sm font-semibold text-primary-foreground animate-[answer-pop_700ms_ease-out]">
                NEW BEST · 최고점 갱신!
              </p>
            ) : (
              <p className="text-muted-foreground">
                최고점과의 차이는 {Math.max(personalBestAtStart - score, 0).toLocaleString()}점이에요.
              </p>
            )}
            <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <Flame className="size-4 text-primary" aria-hidden="true" />
              최고 연속 정답 {bestStreak}
            </p>
          </div>

          {mpEnabled && mpPlayers.length > 0 && (
            <div className="flex flex-col gap-3">
              <h2 className="font-serif text-lg font-semibold">최종 순위</h2>
              <ol className="overflow-hidden rounded-2xl border border-border bg-card">
                {[...mpPlayers].sort((a, b) => b.score - a.score).map((player, rank) => (
                  <li key={player.id} className="flex items-center justify-between border-b border-border px-5 py-4 last:border-b-0">
                    <span className="flex items-center gap-3">
                      <span className={cn("flex size-8 items-center justify-center rounded-full text-sm font-bold", rank === 0 ? "bg-primary text-primary-foreground" : "bg-secondary")}>
                        {rank + 1}
                      </span>
                      {player.name}
                      {player.role === "host" && <span className="text-xs text-muted-foreground">호스트</span>}
                    </span>
                    <span className="font-serif text-xl font-bold tabular-nums">{player.score.toLocaleString()}점</span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {missed.length > 0 && (
            <div className="flex flex-col gap-3">
              <h2 className="font-serif text-lg font-semibold">다시 볼 단어</h2>
              <ul className="overflow-hidden rounded-2xl border border-border bg-card">
                {missed.map((word) => (
                  <li key={word.id} className="flex items-baseline justify-between gap-4 border-b border-border px-5 py-4 last:border-b-0">
                    <button
                      type="button"
                      onClick={() => setSelectedWord(word)}
                      className="font-serif text-lg font-semibold hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >
                      {word.word}
                    </button>
                    <span className="truncate text-sm text-muted-foreground">{meaningText(word)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex flex-wrap justify-end gap-3">
            {mpEnabled && mpRole === "host" && (
              <button
                type="button"
                onClick={() => mpSocket?.send(JSON.stringify({ type: "host_action", payload: { type: "lobby_return" } }))}
                className="h-11 rounded-full border border-border bg-card px-5 text-sm font-medium transition-colors hover:bg-secondary"
              >
                대기실로
              </button>
            )}
            <button
              type="button"
              onClick={() => setPhase("ready")}
              className="h-11 rounded-full border border-border bg-card px-5 text-sm font-medium transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-ring"
            >
              설정 바꾸기
            </button>
            <button
              type="button"
              onClick={mpEnabled && mpRole === "host" ? startMultiplayerMatch : mpEnabled ? () => {
                mpSocket?.send(JSON.stringify({ type: "host_action", payload: { type: "lobby_return" } }));
                setPhase("ready");
              } : start}
              className="flex h-11 items-center gap-2 rounded-full bg-foreground px-5 text-sm font-medium text-background transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <RotateCcw className="size-4" aria-hidden="true" />
              다시 하기
            </button>
          </div>
        </section>
      )}

      {selectedWord && (
        <WordModal
          word={selectedWord}
          open
          onOpenChange={(open) => {
            if (!open) setSelectedWord(undefined);
          }}
          known={knownIds.has(selectedWord.id)}
          onToggleKnown={() => toggleKnown(selectedWord.id)}
        />
      )}
    </div>
  );
}

type PlayingScreenProps = {
  question: Question;
  mode: Mode;
  index: number;
  total: number;
  score: number;
  personalBest: number;
  mpTime: number | null;
  mpPlayers: MultiplayerPlayer[];
  streak: number;
  pickedId: number | null;
  onPick: (option: Word) => void;
  onNext: () => void;
};

function PlayingScreen({ question, mode, index, total, score, personalBest, mpTime, mpPlayers, streak, pickedId, onPick, onNext }: PlayingScreenProps) {
  const answered = pickedId !== null;
  const correct = pickedId === question.word.id;
  const percent = Math.round(((index + (answered ? 1 : 0)) / total) * 100);

  return (
    <section aria-label="퀴즈" className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <p className="tabular-nums">{index + 1} / {total}</p>
            {mpTime !== null && (
              <span className={cn("rounded-full px-3 py-1 font-bold tabular-nums", mpTime <= 10 ? "bg-destructive text-white" : "bg-primary text-primary-foreground")}>
                {Math.floor(mpTime / 60)}:{String(mpTime % 60).padStart(2, "0")}
              </span>
            )}
          </div>
          <p className="flex items-center gap-4 tabular-nums">
            <span className="rounded-full bg-card px-2.5 py-1 text-foreground">{score.toLocaleString()}점</span>
            {personalBest > 0 && <span className="text-xs">최고 {personalBest.toLocaleString()}</span>}
            <span className={cn("flex items-center gap-1.5 rounded-full px-2.5 py-1", streak >= 3 ? "bg-primary text-primary-foreground" : "text-muted-foreground")}>
              <Zap className="size-3.5" aria-hidden="true" />
              연속 {streak}
            </span>
          </p>
        </div>
        <div role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label="퀴즈 진행도" className="h-1.5 overflow-hidden rounded-full bg-secondary">
          <div className="h-full rounded-full bg-primary transition-[width] duration-500 motion-reduce:transition-none" style={{ width: `${percent}%` }} />
        </div>
      </div>

      {mpPlayers.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto rounded-2xl border border-border bg-card p-2">
          {[...mpPlayers].sort((a, b) => b.score - a.score).map((player, rank) => (
            <div key={player.id} className="flex min-w-36 items-center justify-between gap-3 rounded-xl bg-background px-3 py-2 text-xs">
              <span className="font-medium">{rank + 1}. {player.name}</span>
              <span className="tabular-nums text-primary">{player.score.toLocaleString()}</span>
            </div>
          ))}
        </div>
      )}

      {mode === "scramble" ? (
        <ScrambleScreen key={question.word.id} question={question} answered={answered} correct={correct} pickedId={pickedId} onPick={onPick} />
      ) : (
        <ChoiceScreen key={`${mode}-${question.word.id}`} question={question} mode={mode} answered={answered} pickedId={pickedId} onPick={onPick} />
      )}

      <div className="flex min-h-11 items-center justify-between gap-4">
        <p role="status" className="text-sm font-medium">
          {answered && (correct ? (
            <span className="flex items-center gap-1.5 text-accent-foreground">
              <Check className="size-4" />
              정답! +{(question.points + (streak >= 3 ? (streak - 2) * 25 : 0)).toLocaleString()}점
            </span>
          ) : (
            `아쉬워요. 정답은 "${question.word.word}"`
          ))}
        </p>
        {answered && (
          <button
            type="button"
            onClick={onNext}
            className="flex h-11 shrink-0 items-center gap-2 rounded-full bg-foreground px-5 text-sm font-medium text-background transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {index + 1 >= total ? "결과 보기" : "다음 문제"}
            <ArrowRight className="size-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </section>
  );
}

function DifficultyBadge({ difficulty, points }: { difficulty: Difficulty; points: number }) {
  const styles: Record<Difficulty, string> = {
    easy: "bg-accent text-accent-foreground",
    medium: "bg-secondary text-secondary-foreground",
    hard: "bg-primary text-primary-foreground",
  };
  return (
    <span className={cn("rounded-full px-2.5 py-1 text-xs font-bold", styles[difficulty])}>
      {difficultyMeta[difficulty].label} · +{points}점
    </span>
  );
}

function ChoiceScreen({
  question,
  mode,
  answered,
  pickedId,
  onPick,
}: {
  question: Question;
  mode: Mode;
  answered: boolean;
  pickedId: number | null;
  onPick: (option: Word) => void;
}) {
  const isCorrect = pickedId === question.word.id;
  const blankExample = question.word.example
    ? question.word.example.replace(new RegExp(question.word.word, "gi"), "______")
    : "";

  return (
    <>
      <div
        className="context-stage relative flex min-h-52 flex-col items-center justify-center overflow-hidden rounded-[2rem] border border-primary/10 bg-[linear-gradient(135deg,var(--color-card)_0%,var(--color-secondary)_100%)] px-6 py-10 text-center shadow-[0_24px_48px_-30px_oklch(0.4_0.08_50/0.35)] sm:px-10"
      >
        <Sparkles className="absolute left-8 top-7 size-5 text-primary/30 animate-pulse" aria-hidden="true" />
        <TextQuote className="absolute bottom-6 right-8 size-10 text-primary/10" aria-hidden="true" />
        {answered && isCorrect && (
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            {[0, 1, 2, 3, 4, 5].map((spark) => (
              <span
                key={spark}
                className="absolute left-1/2 top-1/2 size-1.5 rounded-full bg-primary"
                style={{
                  transform: `rotate(${spark * 60}deg) translateY(-58px)`,
                  opacity: 0.75,
                  animation: `answer-pop 700ms ${spark * 45}ms ease-out both`,
                }}
              />
            ))}
          </div>
        )}
        <div className="relative mb-5 flex items-center gap-2">
          <span className="rounded-full border border-border/80 bg-background/85 px-3 py-1 text-xs font-medium tracking-[0.12em] text-muted-foreground backdrop-blur">
            신호 02 · 문맥 추적
          </span>
          <DifficultyBadge difficulty={question.difficulty} points={question.points} />
        </div>
        <div className="relative flex max-w-2xl flex-col gap-3 animate-[paper-in_500ms_ease-out]">
          {blankExample ? (
            <p className="font-serif text-2xl font-semibold leading-relaxed text-balance sm:text-3xl">{blankExample}</p>
          ) : (
            <p className="font-serif text-2xl font-semibold leading-relaxed">{meaningText(question.word)}</p>
          )}
          {question.word.translation && (
            <p className="text-sm text-muted-foreground">예문 번역은 정답 확인 후 공개됩니다</p>
          )}
        </div>
      </div>

      <ul className="grid gap-3 sm:grid-cols-2">
        {question.options.map((option, optionIndex) => {
          const isAnswer = option.id === question.word.id;
          const isPicked = option.id === pickedId;
          return (
            <li key={option.id} className="option-enter" style={{ animationDelay: `${optionIndex * 70}ms` }}>
              <button
                type="button"
                onClick={() => onPick(option)}
                disabled={answered}
                className={cn(
                  "option-enter flex min-h-16 w-full items-center gap-4 rounded-2xl border px-5 py-4 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-default",
                  !answered && "border-border bg-card hover:-translate-y-0.5 hover:border-primary/40 hover:bg-secondary",
                  answered && isAnswer && "answer-pop border-transparent bg-accent text-accent-foreground",
                  answered && isPicked && !isAnswer && "wrong-shake border-destructive/40 bg-destructive/10 text-destructive",
                  answered && !isAnswer && !isPicked && "border-border bg-card opacity-45",
                )}
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-current/25 text-xs font-bold tabular-nums">
                  {String(optionIndex + 1).padStart(2, "0")}
                </span>
                <span className="font-serif text-lg font-semibold">{option.word}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}

function ScrambleScreen({
  question,
  answered,
  correct,
  onPick,
}: {
  question: Question;
  answered: boolean;
  correct: boolean;
  pickedId: number | null;
  onPick: (option: Word) => void;
}) {
  const [selected, setSelected] = useState<number[]>([]);

  const submit = () => {
    if (selected.length !== question.letters.length) return;
    const value = selected.map((letterIndex) => question.letters[letterIndex]).join("");
    if (value === question.word.word.toLowerCase()) {
      onPick(question.word);
    } else {
      onPick(question.options.find((option) => option.id !== question.word.id) ?? question.options[0]);
    }
  };

  return (
    <>
      <div className="scramble-stage relative flex min-h-52 flex-col items-center justify-center overflow-hidden rounded-[2rem] border border-primary/10 bg-[linear-gradient(145deg,var(--color-card)_20%,var(--color-secondary)_100%)] px-6 py-10 text-center shadow-[0_24px_48px_-30px_oklch(0.4_0.08_50/0.35)]">
        <div className="scramble-cogs absolute inset-0 opacity-25" />
        <div className="relative mb-5 flex items-center gap-2">
          <span className="rounded-full border border-border bg-background/85 px-3 py-1 text-xs font-medium tracking-[0.12em] text-muted-foreground backdrop-blur">
            신호 03 · 철자 복원
          </span>
          <DifficultyBadge difficulty={question.difficulty} points={question.points} />
        </div>
        <p className="relative mb-2 text-sm text-muted-foreground">아래 뜻에 맞는 단어를 조립하세요</p>
        <p className="relative max-w-xl font-serif text-2xl font-semibold text-balance animate-[paper-in_500ms_ease-out] sm:text-3xl">{meaningText(question.word)}</p>
      </div>

      <div className={cn("flex min-h-20 flex-wrap items-center justify-center gap-2 rounded-2xl border border-dashed p-4 transition-colors", answered ? "border-primary/30 bg-accent/40" : "border-border bg-card")}>
        {selected.map((letterIndex, slotIndex) => (
          <button
            key={`${letterIndex}-${slotIndex}`}
            type="button"
            disabled={answered}
            onClick={() => setSelected((previous) => previous.filter((_, index) => index !== slotIndex))}
            className={cn("letter-drop flex size-12 items-center justify-center rounded-xl font-serif text-xl font-bold uppercase transition-colors", correct ? "answer-pop bg-accent text-accent-foreground" : answered ? "wrong-shake bg-destructive/10 text-destructive" : "bg-primary text-primary-foreground")}
            aria-label="선택한 글자 제거"
          >
            {question.letters[letterIndex]}
          </button>
        ))}
      </div>

      {!answered && (
        <div className="flex flex-col items-center gap-5">
          <div className="flex flex-wrap justify-center gap-2">
            {question.letters.map((letter, letterIndex) => {
              const used = selected.includes(letterIndex);
              return (
                <button
                  key={`${letter}-${letterIndex}`}
                  type="button"
                  disabled={used}
                  onClick={() => setSelected((previous) => [...previous, letterIndex])}
                  className="letter-source flex size-12 items-center justify-center rounded-xl border border-border bg-card font-serif text-xl font-bold uppercase shadow-sm transition-all hover:-translate-y-1 hover:rotate-3 hover:border-primary/40 hover:bg-secondary disabled:scale-90 disabled:opacity-20"
                >
                  {letter}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={submit}
            disabled={selected.length !== question.letters.length}
            className="flex h-11 items-center gap-2 rounded-full bg-foreground px-6 text-sm font-medium text-background disabled:cursor-not-allowed disabled:opacity-35"
          >
            복원 확인
            <ArrowRight className="size-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </>
  );
}
