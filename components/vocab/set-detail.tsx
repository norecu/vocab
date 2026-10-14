'use client'

import { useState, type ReactNode } from 'react'
import Link from 'next/link'
import { BookOpenCheck, Check, Eye, Gamepad2, Trash2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useVocab, type WordSet } from '@/lib/vocab-store'
import type { Word } from '@/lib/words'

type HideMode = 'off' | 'meaning' | 'word'

const hideOptions: { value: HideMode; label: string }[] = [
  { value: 'off', label: '가리기 끄기' },
  { value: 'meaning', label: '의미 가리기' },
  { value: 'word', label: '단어 가리기' },
]

type SetDetailProps = {
  set: WordSet
  onDelete: (id: string) => void
}

type FlipCellProps = {
  covered: boolean
  active: boolean
  label: string
  onToggle: () => void
  children: ReactNode
}

function FlipCell({ covered, active, label, onToggle, children }: FlipCellProps) {
  if (!active) return <div className="min-w-0">{children}</div>

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={!covered}
      aria-label={covered ? `${label} 보기` : `${label} 다시 가리기`}
      className="relative block min-w-0 cursor-pointer rounded-lg text-left [perspective:600px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
    >
      <span
        aria-hidden={covered}
        className={cn(
          'block origin-center transition-[transform,opacity] duration-300 ease-in-out [backface-visibility:hidden] motion-reduce:transition-none',
          covered ? 'pointer-events-none opacity-0 [transform:rotateX(90deg)]' : 'opacity-100',
        )}
      >
        {children}
      </span>
      <span
        aria-hidden="true"
        className={cn(
          'absolute inset-0 flex items-center transition-opacity duration-200 motion-reduce:transition-none',
          covered ? 'opacity-100 delay-150' : 'opacity-0',
        )}
      >
        <span className="h-2.5 w-full max-w-28 rounded-full bg-muted" />
      </span>
    </button>
  )
}

function WordCell({ word }: { word: Word }) {
  return (
    <span className="flex items-baseline gap-2">
      <span className="font-serif text-lg font-semibold">{word.word}</span>
      <span className="text-xs text-muted-foreground">{word.pos}</span>
    </span>
  )
}

function MeaningCell({ meanings }: { meanings: string[] }) {
  if (meanings.length === 1) {
    return <span className="block text-pretty">{meanings[0]}</span>
  }
  return (
    <ol className="flex flex-col gap-0.5">
      {meanings.map((meaning, index) => (
        <li key={meaning} className="flex gap-2 text-pretty">
          <span className="w-3 shrink-0 text-xs leading-6 text-muted-foreground tabular-nums">
            {index + 1}
          </span>
          <span>{meaning}</span>
        </li>
      ))}
    </ol>
  )
}

export function SetDetail({ set, onDelete }: SetDetailProps) {
  const { knownIds, toggleKnown, getSetWords } = useVocab()
  const [confirming, setConfirming] = useState(false)
  const [hideMode, setHideMode] = useState<HideMode>('off')
  const [revealed, setRevealed] = useState<Set<number>>(new Set())

  const setWords = getSetWords(set.id)
  const known = setWords.filter((word) => knownIds.has(word.id)).length
  const swapped = hideMode === 'word'
  const hiding = hideMode !== 'off'

  const changeMode = (mode: HideMode) => {
    setHideMode(mode)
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

  const revealAll = () => setRevealed(new Set(setWords.map((word) => word.id)))
  const coverAll = () => setRevealed(new Set())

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
        <div className="flex shrink-0 flex-wrap gap-2">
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
            <span className="hidden text-muted-foreground sm:inline">가려진 칸을 눌러 잠깐 확인하세요</span>
            <button
              type="button"
              onClick={revealed.size === 0 ? revealAll : coverAll}
              className="flex h-9 items-center gap-1.5 rounded-full border border-border px-4 transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-ring"
            >
              <Eye className="size-4" aria-hidden="true" />
              {revealed.size === 0 ? '모두 보기' : '모두 가리기'}
            </button>
          </div>
        )}
      </div>

      <ul className="overflow-hidden rounded-2xl border border-border bg-card">
        {setWords.map((word) => {
          const isKnown = knownIds.has(word.id)
          const covered = hiding && !revealed.has(word.id)
          const wordCell = (
            <FlipCell
              active={hideMode === 'word'}
              covered={covered}
              label={`${word.word} 단어`}
              onToggle={() => toggleReveal(word.id)}
            >
              <WordCell word={word} />
            </FlipCell>
          )
          const meaningCell = (
            <FlipCell
              active={hideMode === 'meaning'}
              covered={covered}
              label={`${word.word}의 의미`}
              onToggle={() => toggleReveal(word.id)}
            >
              <MeaningCell meanings={word.meanings} />
            </FlipCell>
          )

          return (
            <li
              key={word.id}
              className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_auto] items-center gap-x-4 border-b border-border px-5 py-4 last:border-b-0 sm:gap-x-8"
            >
              {swapped ? meaningCell : wordCell}
              {swapped ? wordCell : meaningCell}
              <div className="flex items-center gap-3">
                <span className="hidden text-xs text-muted-foreground sm:block">{word.level}</span>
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
              </div>
            </li>
          )
        })}
      </ul>

      {!set.preset && (
        <div className="flex justify-end">
          {confirming ? (
            <div className="flex items-center gap-3 text-sm">
              <span className="text-muted-foreground">정말 삭제할까요?</span>
              <button
                type="button"
                onClick={() => onDelete(set.id)}
                className="h-9 rounded-full bg-destructive px-4 font-medium text-white transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                삭제
              </button>
              <button
                type="button"
                onClick={() => setConfirming(false)}
                className="h-9 rounded-full border border-border px-4 hover:bg-secondary focus-visible:outline-2 focus-visible:outline-ring"
              >
                취소
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirming(true)}
              className="flex h-9 items-center gap-1.5 rounded-full px-3 text-sm text-muted-foreground transition-colors hover:text-destructive focus-visible:outline-2 focus-visible:outline-ring"
            >
              <Trash2 className="size-4" aria-hidden="true" />
              세트 삭제
            </button>
          )}
        </div>
      )}
    </section>
  )
}
