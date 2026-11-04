"use client";

import { useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { BookOpenCheck, Check, ChevronDown, Gamepad2, Search, Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { useVocab, type WordSet } from "@/lib/vocab-store";
import { meaningText, type Sense, type Word } from "@/lib/words";
import { SetSettings } from "./set-settings";
import { WordModal } from "./word-modal";
import { WordEntry } from "./word-entry";

export type HideMode = "off" | "meaning" | "word";
type HideTarget = Exclude<HideMode, "off">;

type StatusFilter = "all" | "starred" | "unknown" | "known";
type SortOrder = "default" | "alpha";

const hideOptions: { value: HideTarget; label: string }[] = [
  { value: "meaning", label: "의미" },
  { value: "word", label: "단어" },
];

const filterOptions: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "모든 단어" },
  { value: "starred", label: "중요 단어" },
  { value: "unknown", label: "못 외운 단어" },
  { value: "known", label: "외운 단어" },
];

const sortOptions: { value: SortOrder; label: string }[] = [
  { value: "default", label: "추가한 순" },
  { value: "alpha", label: "ABC 순" },
];

type SetDetailProps = {
  set: WordSet;
  hideMode: HideMode;
  onHideModeChange: (mode: HideMode) => void;
  onDelete: (id: string) => void;
};

const faceClass = "col-start-1 row-start-1 min-w-0 transition-transform duration-[250ms] ease-in-out [backface-visibility:hidden] motion-reduce:transition-none";

type FlipCellProps = {
  interactive: boolean;
  covered: boolean;
  label: string;
  onToggle: () => void;
  children: ReactNode;
};

function FlipCell({ interactive, covered, label, onToggle, children }: FlipCellProps) {
  return (
    <div className="relative min-w-0">
      <div className="grid min-w-0 [perspective:700px]">
        <div inert={covered} aria-hidden={covered} className={cn(faceClass, covered ? "delay-0 [transform:rotateX(-90deg)]" : "delay-[250ms] [transform:rotateX(0deg)]")}>
          {children}
        </div>
        <div aria-hidden="true" className={cn(faceClass, "flex items-center", covered ? "delay-[250ms] [transform:rotateX(0deg)]" : "delay-0 [transform:rotateX(90deg)]")}>
          <span className="h-2.5 w-24 rounded-full bg-muted" />
        </div>
      </div>
      {interactive && (
        <button
          type="button"
          onClick={onToggle}
          aria-pressed={!covered}
          aria-label={covered ? `${label} 보기` : `${label} 다시 가리기`}
          className="absolute -inset-y-2 -inset-x-2 z-10 cursor-pointer rounded-lg focus-visible:outline-2 focus-visible:outline-ring"
        />
      )}
    </div>
  );
}

function WordCell({ word, onOpen }: { word: Word; onOpen: () => void }) {
  return (
    <button type="button" onClick={onOpen} className="flex flex-col gap-0.5 rounded-sm text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
      <WordEntry word={word} showMeanings={false} pronunciationBelow className="text-muted-foreground" wordClassName="text-foreground" />
    </button>
  );
}

function SenseMeanings({ sense }: { sense: Sense }) {
  if (sense.meanings.length === 1) {
    return <p className="leading-6 text-pretty">{sense.meanings[0]}</p>;
  }
  return (
    <ol className="flex flex-col">
      {sense.meanings.map((meaning, index) => (
        <li key={meaning} className="flex gap-2 leading-6 text-pretty">
          <span className="flex w-5 shrink-0 items-center justify-center self-stretch text-xs text-muted-foreground tabular-nums">{index + 1}</span>
          <span>{meaning}</span>
        </li>
      ))}
    </ol>
  );
}

function MeaningCell({ senses }: { senses: Sense[] }) {
  return (
    <ul className="flex flex-col gap-3">
      {/* 이전 품사 상단 여백 참고: mt-0.5 때문에 2px 내려갔음
      <li className="flex items-start gap-3">
        <span className="mt-0.5 w-12 shrink-0 rounded-full bg-secondary py-0.5 text-center text-[11px] leading-5 text-secondary-foreground">품사</span>
        <div className="min-w-0 flex-1">
          <SenseMeanings sense={sense} />
        </div>
      </li>
      */}
      {senses.map((sense, index) => (
        <li key={`${sense.pos}-${index}`} className="flex items-start gap-3">
          <span className="mt-0 w-12 shrink-0 rounded-full bg-secondary py-0.5 text-center text-[11px] leading-5 text-secondary-foreground">{sense.pos}</span>
          <div className="min-w-0 flex-1">
            <SenseMeanings sense={sense} />
          </div>
        </li>
      ))}
    </ul>
  );
}

function HidePreview({ target }: { target: HideTarget }) {
  const wordBar = <span className="h-1.5 w-3 rounded-full bg-current" />;
  const meaningBars = (
    <span className="flex flex-col gap-[3px]">
      <span className="h-[3px] w-4 rounded-full bg-current opacity-60" />
      <span className="h-[3px] w-3 rounded-full bg-current opacity-60" />
    </span>
  );
  const covered = <span className="h-3.5 w-[18px] rounded-[3px] border border-dashed border-current opacity-60" />;

  return (
    <span aria-hidden="true" className="flex h-5 w-11 shrink-0 items-center justify-between rounded-md border border-current/25 px-1">
      {target === "meaning" ? (
        <>
          {wordBar}
          {covered}
        </>
      ) : (
        <>
          {meaningBars}
          {covered}
        </>
      )}
    </span>
  );
}

type SelectPillProps<T extends string> = {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
};

function SelectPill<T extends string>({ label, value, options, onChange }: SelectPillProps<T>) {
  return (
    <label className="relative block">
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value as T)}
        className="h-10 cursor-pointer appearance-none rounded-full border border-input bg-card pl-4 pr-9 text-sm focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-ring/30"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
    </label>
  );
}

export function SetDetail({ set, hideMode, onHideModeChange, onDelete }: SetDetailProps) {
  const { knownIds, starredIds, toggleKnown, toggleStarred, getSetWords } = useVocab();
  const [revealed, setRevealed] = useState<Set<number>>(new Set());
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [sort, setSort] = useState<SortOrder>("default");
  const [selectedWordId, setSelectedWordId] = useState<number>();

  const setWords = getSetWords(set.id);
  const selectedWord = setWords.find((word) => word.id === selectedWordId) ?? setWords[0];
  const known = setWords.filter((word) => knownIds.has(word.id)).length;
  const starred = setWords.filter((word) => starredIds.has(word.id)).length;
  const swapped = hideMode === "word";

  const visibleWords = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    const matched = setWords.filter((word) => {
      if (filter === "starred" && !starredIds.has(word.id)) return false;
      if (filter === "known" && !knownIds.has(word.id)) return false;
      if (filter === "unknown" && knownIds.has(word.id)) return false;
      if (!keyword) return true;
      return word.word.toLowerCase().includes(keyword) || meaningText(word).toLowerCase().includes(keyword);
    });
    return sort === "alpha" ? [...matched].sort((a, b) => a.word.localeCompare(b.word)) : matched;
  }, [setWords, query, filter, sort, knownIds, starredIds]);

  const toggleHide = (target: HideTarget) => {
    onHideModeChange(hideMode === target ? "off" : target);
    setRevealed(new Set());
  };

  const toggleReveal = (id: number) => {
    setRevealed((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <section aria-label={`${set.name} 상세`} className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 flex-col gap-2">
          <h2 className="font-serif text-3xl font-bold tracking-tight text-balance">{set.name}</h2>
          {set.description && <p className="text-pretty text-muted-foreground">{set.description}</p>}
          <p className="text-sm text-muted-foreground tabular-nums">
            {setWords.length}개 단어 · {known}개 외움 · {starred}개 중요
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <Link
            href={`/study?set=${set.id}`}
            className="flex h-10 items-center gap-1.5 rounded-full bg-foreground px-4 text-sm font-medium text-background transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <BookOpenCheck className="size-4" aria-hidden="true" />
            암기하기
          </Link>
          <Link
            href={`/game?set=${set.id}`}
            className="flex h-10 items-center gap-1.5 rounded-full border border-border bg-card px-4 text-sm font-medium transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-ring"
          >
            <Gamepad2 className="size-4" aria-hidden="true" />
            게임
          </Link>
          {!set.locked && (
            <div className="ml-2">
              <SetSettings set={set} onDelete={onDelete} />
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label className="relative block min-w-48 flex-1 sm:max-w-xs">
          <span className="sr-only">단어 또는 뜻 검색</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="단어 또는 뜻 검색"
            className="h-10 w-full rounded-full border border-input bg-card pl-11 pr-4 text-sm placeholder:text-muted-foreground focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-ring/30"
          />
        </label>
        <SelectPill label="단어 필터" value={filter} options={filterOptions} onChange={setFilter} />
        <SelectPill label="정렬" value={sort} options={sortOptions} onChange={setSort} />

        <div role="group" aria-label="가리기" className="ml-auto flex items-center gap-2">
          <span className="text-sm text-muted-foreground">가리기</span>
          {hideOptions.map((option) => {
            const active = hideMode === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => toggleHide(option.value)}
                aria-pressed={active}
                className={cn(
                  "flex h-10 items-center gap-2.5 rounded-full border pl-2.5 pr-4 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  active ? "border-foreground bg-foreground font-medium text-background" : "border-border bg-card hover:bg-secondary",
                )}
              >
                <HidePreview target={option.value} />
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      {visibleWords.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border py-14 text-center text-sm text-muted-foreground">
          {setWords.length === 0 ? "이 세트에는 아직 단어가 없어요." : "조건에 맞는 단어가 없어요."}
        </p>
      ) : (
        <ul className="overflow-hidden rounded-2xl border border-border bg-card">
          {visibleWords.map((word) => {
            const isKnown = knownIds.has(word.id);
            const isStarred = starredIds.has(word.id);
            const isRevealed = revealed.has(word.id);
            const wordCell = (
              <FlipCell interactive={hideMode === "word"} covered={hideMode === "word" && !isRevealed} label={`${word.word} 단어`} onToggle={() => toggleReveal(word.id)}>
                <WordCell word={word} onOpen={() => setSelectedWordId(word.id)} />
              </FlipCell>
            );
            const meaningCell = (
              <FlipCell interactive={hideMode === "meaning"} covered={hideMode === "meaning" && !isRevealed} label={`${word.word}의 의미`} onToggle={() => toggleReveal(word.id)}>
                <MeaningCell senses={word.senses} />
              </FlipCell>
            );

            return (
              <li key={word.id} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)_auto] items-center gap-x-4 border-b border-border px-5 py-4 last:border-b-0 sm:gap-x-8">
                {swapped ? meaningCell : wordCell}
                {swapped ? wordCell : meaningCell}
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => toggleStarred(word.id)}
                    aria-pressed={isStarred}
                    aria-label={`${word.word} 중요 단어로 표시`}
                    className={cn(
                      "flex size-8 shrink-0 items-center justify-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-ring",
                      isStarred ? "text-primary" : "text-muted-foreground/40 hover:text-muted-foreground",
                    )}
                  >
                    <Star className={cn("size-[18px]", isStarred && "fill-current")} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleKnown(word.id)}
                    aria-pressed={isKnown}
                    aria-label={`${word.word} 외웠다고 표시`}
                    className={cn(
                      "flex size-8 shrink-0 items-center justify-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-ring",
                      isKnown ? "border-transparent bg-accent text-accent-foreground" : "border-border text-transparent hover:text-muted-foreground",
                    )}
                  >
                    <Check className="size-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {selectedWord && (
        <WordModal
          word={selectedWord}
          open={selectedWordId !== undefined && selectedWord.id === selectedWordId}
          onOpenChange={(open) => {
            if (!open) setSelectedWordId(undefined);
          }}
          known={knownIds.has(selectedWord.id)}
          onToggleKnown={() => toggleKnown(selectedWord.id)}
        />
      )}
    </section>
  );
}
