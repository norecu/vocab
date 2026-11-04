"use client";

import { useState } from "react";
import { ArrowRight, Flame, Gamepad2, RotateCcw, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";
import { useVocab } from "@/lib/vocab-store";
import { meaningText, type Word } from "@/lib/words";
import { PageHeading } from "./page-heading";
import { SetPicker } from "./set-picker";
import { WordModal } from "./word-modal";
import { WordEntry } from "./word-entry";

type Mode = "meaning" | "word";
type Phase = "ready" | "playing" | "done";
type Question = { word: Word; options: Word[] };

const ROUND_SIZE = 10;

const modes: { id: Mode; label: string; hint: string }[] = [
  { id: "meaning", label: "단어 → 뜻", hint: "영어 단어를 보고 뜻을 고르세요" },
  { id: "word", label: "뜻 → 단어", hint: "뜻을 보고 알맞은 영어 단어를 고르세요" },
];

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildQuestions(pool: Word[], everyWord: Word[], mode: Mode): Question[] {
  const text = (word: Word) => (mode === "meaning" ? meaningText(word) : word.word);
  return shuffle(pool)
    .slice(0, ROUND_SIZE)
    .map((word) => {
      const distractors = shuffle(everyWord.filter((item) => text(item) !== text(word))).slice(0, 3);
      return { word, options: shuffle([word, ...distractors]) };
    });
}

export function GameView({ initialSetId }: { initialSetId?: string }) {
  const { sets, words, knownIds, toggleKnown, getSetWords } = useVocab();
  const [setId, setSetId] = useState<string | undefined>(() => sets.find((set) => set.id === initialSetId)?.id ?? sets[0]?.id);
  const [mode, setMode] = useState<Mode>("meaning");
  const [phase, setPhase] = useState<Phase>("ready");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [index, setIndex] = useState(0);
  const [pickedId, setPickedId] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [missed, setMissed] = useState<Word[]>([]);
  const [selectedWord, setSelectedWord] = useState<Word>();

  const currentSet = sets.find((set) => set.id === setId) ?? sets[0];
  const poolSize = currentSet ? currentSet.wordIds.length : 0;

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
    setPhase("playing");
  };

  const pick = (option: Word) => {
    if (pickedId !== null) return;
    const question = questions[index];
    setPickedId(option.id);
    if (option.id === question.word.id) {
      const nextStreak = streak + 1;
      setScore((value) => value + 1);
      setStreak(nextStreak);
      setBestStreak((value) => Math.max(value, nextStreak));
    } else {
      setStreak(0);
      setMissed((previous) => [...previous, question.word]);
    }
  };

  const next = () => {
    if (index + 1 >= questions.length) {
      setPhase("done");
      return;
    }
    setIndex((value) => value + 1);
    setPickedId(null);
  };

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-6 py-10 sm:py-14">
      <PageHeading eyebrow="Game" title="단어 게임" description="4지선다 퀴즈로 외운 단어를 가볍게 복습해 보세요." />

      {sets.length === 0 || !currentSet ? (
        <p className="rounded-2xl border border-dashed border-border py-20 text-center text-sm text-muted-foreground">게임을 하려면 먼저 단어 세트를 만들어 주세요.</p>
      ) : phase === "ready" ? (
        <section aria-label="게임 설정" className="flex flex-col gap-8">
          <div className="flex flex-col gap-3">
            <h2 className="font-serif text-lg font-semibold">세트</h2>
            <SetPicker sets={sets} value={currentSet.id} onChange={setSetId} />
          </div>

          <div className="flex flex-col gap-3">
            <h2 className="font-serif text-lg font-semibold">게임 방식</h2>
            <div role="group" aria-label="게임 방식" className="grid gap-3 sm:grid-cols-2">
              {modes.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setMode(item.id)}
                  aria-pressed={mode === item.id}
                  className={cn(
                    "flex flex-col gap-1 rounded-2xl border px-5 py-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                    mode === item.id ? "border-primary/40 bg-secondary" : "border-border bg-card hover:bg-muted",
                  )}
                >
                  <span className="font-serif text-base font-semibold">{item.label}</span>
                  <span className="text-sm text-muted-foreground">{item.hint}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-border pt-6">
            <p className="text-sm text-muted-foreground tabular-nums">
              {Math.min(ROUND_SIZE, poolSize)}문제 · {currentSet.name}
            </p>
            <button
              type="button"
              onClick={start}
              disabled={poolSize === 0}
              className="flex h-12 items-center gap-2 rounded-full bg-primary px-7 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Gamepad2 className="size-4" aria-hidden="true" />
              게임 시작
            </button>
          </div>
        </section>
      ) : phase === "playing" ? (
        <PlayingScreen question={questions[index]} mode={mode} index={index} total={questions.length} score={score} streak={streak} pickedId={pickedId} onPick={pick} onNext={next} />
      ) : (
        <section aria-label="게임 결과" className="flex flex-col gap-8">
          <div className="flex flex-col items-center gap-4 rounded-3xl border border-border bg-card px-8 py-12 text-center shadow-[0_24px_48px_-28px_oklch(0.4_0.08_50/0.35)]">
            <Trophy className="size-7 text-primary" aria-hidden="true" />
            <p className="font-serif text-6xl font-bold tabular-nums">
              {score}
              <span className="text-3xl font-normal text-muted-foreground"> / {questions.length}</span>
            </p>
            <p className="text-muted-foreground">
              {score === questions.length ? "완벽해요! 모두 맞혔어요." : score >= questions.length / 2 ? "잘했어요. 조금만 더 복습해 볼까요?" : "괜찮아요. 한 번 더 도전해 보세요."}
            </p>
            <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <Flame className="size-4 text-primary" aria-hidden="true" />
              최고 연속 정답 {bestStreak}
            </p>
          </div>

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
            <button
              type="button"
              onClick={() => setPhase("ready")}
              className="h-11 rounded-full border border-border bg-card px-5 text-sm font-medium transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-ring"
            >
              설정 바꾸기
            </button>
            <button
              type="button"
              onClick={start}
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
  streak: number;
  pickedId: number | null;
  onPick: (option: Word) => void;
  onNext: () => void;
};

function PlayingScreen({ question, mode, index, total, score, streak, pickedId, onPick, onNext }: PlayingScreenProps) {
  const answered = pickedId !== null;
  const correct = pickedId === question.word.id;
  const percent = Math.round((index / total) * 100);

  return (
    <section aria-label="퀴즈" className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between text-sm text-muted-foreground">
          <p className="tabular-nums">
            {index + 1} / {total}
          </p>
          <p className="flex items-center gap-4 tabular-nums">
            <span>점수 {score}</span>
            <span className="flex items-center gap-1">
              <Flame className="size-3.5 text-primary" aria-hidden="true" />
              {streak}
            </span>
          </p>
        </div>
        <div role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label="퀴즈 진행도" className="h-1.5 overflow-hidden rounded-full bg-secondary">
          <div className="h-full rounded-full bg-primary transition-[width] duration-500 motion-reduce:transition-none" style={{ width: `${percent}%` }} />
        </div>
      </div>

      <div className="flex flex-col items-center gap-3 rounded-3xl border border-border bg-card px-8 py-12 text-center shadow-[0_24px_48px_-28px_oklch(0.4_0.08_50/0.35)]">
        <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium tracking-wide text-secondary-foreground">{mode === "meaning" ? "이 단어의 뜻은?" : "이 뜻의 단어는?"}</span>
        {mode === "meaning" ? (
          <WordEntry word={question.word} showMeanings={false} size="lg" align="center" wordClassName="text-4xl sm:text-5xl" />
        ) : (
          <p className="font-serif text-4xl font-semibold tracking-tight text-balance sm:text-5xl">{meaningText(question.word)}</p>
        )}
      </div>

      <ul className="grid gap-3 sm:grid-cols-2">
        {question.options.map((option, optionIndex) => {
          const isAnswer = option.id === question.word.id;
          const isPicked = option.id === pickedId;
          return (
            <li key={option.id}>
              <button
                type="button"
                onClick={() => onPick(option)}
                disabled={answered}
                className={cn(
                  "flex min-h-16 w-full items-center gap-4 rounded-2xl border px-5 py-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-default",
                  !answered && "border-border bg-card hover:bg-secondary",
                  answered && isAnswer && "border-transparent bg-accent text-accent-foreground",
                  answered && isPicked && !isAnswer && "border-destructive/40 bg-destructive/10 text-destructive",
                  answered && !isAnswer && !isPicked && "border-border bg-card opacity-50",
                )}
              >
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-current/30 text-xs font-medium tabular-nums">{optionIndex + 1}</span>
                {mode === "meaning" ? (
                  <span className="text-pretty font-medium">{meaningText(option)}</span>
                ) : (
                  <WordEntry word={option} showMeanings={false} wordClassName="text-base" />
                )}
              </button>
            </li>
          );
        })}
      </ul>

      <div className="flex min-h-11 items-center justify-between gap-4">
        <p role="status" className="text-sm font-medium">
          {answered && (correct ? "정답이에요!" : `아쉬워요. 정답은 "${mode === "meaning" ? meaningText(question.word) : question.word.word}"`)}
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
