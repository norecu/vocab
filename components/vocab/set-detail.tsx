'use client'

import { useState, type ReactNode } from 'react'
import Link from 'next/link'
import { BookOpenCheck, Check, Eye, Gamepad2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useVocab, type WordSet } from '@/lib/vocab-store'
import type { Sense, Word } from '@/lib/words'
import { SetSettings } from './set-settings'

export type HideMode = 'off' | 'meaning' | 'word'

const hideOptions: { value: HideMode; label: string }[] = [
  { value: 'off', label: '가리기 끄기' },
  { value: 'meaning', label: '의미 가리기' },
  { value: 'word', label: '단어 가리기' },
]

type SetDetailProps = {
  set: WordSet
  hideMode: HideMode
  onHideModeChange: (mode: HideMode) => void
  onDelete: (id: string) => void
}

const faceClass =
  'col-start-1 row-start-1 min-w-0 transition-transform duration-[250ms] ease-in-out [backface-visibility:hidden] motion-reduce:transition-none'

type FlipCellProps = {
  interactive: boolean
  covered: boolean
  label: string
  onToggle: () => void
  children: ReactNode
}

function FlipCell({ interactive, covered, label, onToggle, children }: FlipCellProps) {
  return (
    <div className="relative min-w-0">
      <div className="grid min-w-0 [perspective:700px]">
        <div
          inert={covered}
          aria-hidden={covered}
          className={cn(
            faceClass,
            covered
              ? 'delay-0 [transform:rotateX(-90deg)]'
              : 'delay-[250ms] [transform:rotateX(0deg)]',
          )}
        >
          {children}
        </div>
        <div
          aria-hidden="true"
          className={cn(
            faceClass,
            'flex items-center',
            covered
              ? 'delay-[250ms] [transform:rotateX(0deg)]'
              : 'delay-0 [transform:rotateX(90deg)]',
          )}
        >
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
  )
}

function WordCell({ word }: { word: Word }) {
  return (
    <span className="flex flex-col gap-0.5">
      <span className="font-serif text-lg font-semibold">{word.word}</span>
      {word.ipa && <span className="text-xs text-muted-foreground">{word.ipa}</span>}
    </span>
  )
}

function SenseMeanings({ sense }: { sense: Sense }) {
  if (sense.meanings.length === 1) {
    return <p className="leading-6 text-pretty">{sense.meanings[0]}</p>
  }
  return (
    <ol className="flex flex-col">
      {sense.meanings.map((meaning, index) => (
        <li key={meaning} className="flex gap-2 leading-6 text-pretty">
          <span className="w-3 shrink-0 text-xs text-muted-foreground tabular-nums">
            {index + 1}
          </span>
          <span>{meaning}</span>
        </li>
      ))}
    </ol>
  )
}

function MeaningCell({ senses }: { senses: Sense[] }) {
  return (
    <ul className="flex flex-col gap-3">
      {senses.map((sense, index) => (
        <li key={`${sense.pos}-${index}`} className="flex items-start gap-3">
          <span className="mt-0.5 w-12 shrink-0 rounded-full bg-secondary py-0.5 text-center text-[11px] leading-5 text-secondary-foreground">
            {sense.pos}
          </span>
          <div className="min-w-0 flex-1">
            <SenseMeanings sense={sense} />
          </div>
        </li>
      ))}
    </ul>
  )
}

export function SetDetail({ set, hideMode, onHideModeChange, onDelete }: SetDetailProps) {
  const { knownIds, toggleKnown, getSetWords } = useVocab()
  const [revealed, setRevealed] = useState<Set<number>>(new Set())

  const setWords = getSetWords(set.id)
  const known = setWords.filter((word) => knownIds.has(word.id)).length
  const swapped = hideMode === 'word'
  const hiding = hideMode !== 'off'
  const allRevealed = setWords.length > 0 && setWords.every((word) => revealed.has(word.id))

  const changeMode = (mode: HideMode) => {
    onHideModeChange(mode)
    setRevealed(new Set())
  }

  const toggleReveal = (id: number) => {
    setRevealed((previous) => {
      const next = new Set(previous)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const toggleAll = () =>
    setRevealed(allRevealed ? new Set() : new Set(setWords.map((word) => word.id)))

  return (
    <section aria-label={`${set.name} 상세`} className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 flex-col gap-2">
          <h2 className="font-serif text-3xl font-bold tracking-tight text-balance">{set.name}</h2>
          {set.description && (
            <p className="text-pretty text-muted-foreground">{set.description}</p>
          )}
          <p className="text-sm text-muted-foreground tabular-nums">
            {setWords.length}개 단어 · {known}개 외움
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

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label="가리기 설정"
          className="flex rounded-full border border-border bg-card p-1"
        >
          {hideOptions.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => changeMode(option.value)}
              aria-pressed={hideMode === option.value}
              className={cn(
                'h-8 rounded-full px-4 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-ring',
                hideMode === option.value
                  ? 'bg-foreground font-medium text-background'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
        {hiding && (
          <div className="flex items-center gap-3 text-sm">
            <span className="hidden text-muted-foreground sm:inline">
              가려진 칸을 눌러 잠깐 확인하세요
            </span>
            <button
              type="button"
              onClick={toggleAll}
              className="flex h-9 items-center gap-1.5 rounded-full border border-border px-4 transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-ring"
            >
              <Eye className="size-4" aria-hidden="true" />
              {allRevealed ? '모두 가리기' : '모두 보기'}
            </button>
          </div>
        )}
      </div>

      <ul className="overflow-hidden rounded-2xl border border-border bg-card">
        {setWords.map((word) => {
          const isKnown = knownIds.has(word.id)
          const isRevealed = revealed.has(word.id)
          const wordCell = (
            <FlipCell
              interactive={hideMode === 'word'}
              covered={hideMode === 'word' && !isRevealed}
              label={`${word.word} 단어`}
              onToggle={() => toggleReveal(word.id)}
            >
              <WordCell word={word} />
            </FlipCell>
          )
          const meaningCell = (
            <FlipCell
              interactive={hideMode === 'meaning'}
              covered={hideMode === 'meaning' && !isRevealed}
              label={`${word.word}의 의미`}
              onToggle={() => toggleReveal(word.id)}
            >
              <MeaningCell senses={word.senses} />
            </FlipCell>
          )

          return (
            <li
              key={word.id}
              className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)_auto] items-center gap-x-4 border-b border-border px-5 py-4 last:border-b-0 sm:gap-x-8"
            >
              {swapped ? meaningCell : wordCell}
              {swapped ? wordCell : meaningCell}
              <button
                type="button"
                onClick={() => toggleKnown(word.id)}
                aria-pressed={isKnown}
                aria-label={`${word.word} 외웠다고 표시`}
                className={cn(
                  'flex size-8 shrink-0 items-center justify-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-ring',
                  isKnown
                    ? 'border-transparent bg-accent text-accent-foreground'
                    : 'border-border text-transparent hover:text-muted-foreground',
                )}
              >
                <Check className="size-4" aria-hidden="true" />
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
