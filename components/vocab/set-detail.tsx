'use client'

import { useState } from 'react'
import Link from 'next/link'
import { BookOpenCheck, Check, Gamepad2, Trash2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useVocab, type WordSet } from '@/lib/vocab-store'

type SetDetailProps = {
  set: WordSet
  onDelete: (id: string) => void
}

export function SetDetail({ set, onDelete }: SetDetailProps) {
  const { knownIds, toggleKnown, getSetWords } = useVocab()
  const [confirming, setConfirming] = useState(false)

  const setWords = getSetWords(set.id)
  const known = setWords.filter((word) => knownIds.has(word.id)).length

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

      <ul className="overflow-hidden rounded-2xl border border-border bg-card">
        {setWords.map((word) => {
          const isKnown = knownIds.has(word.id)
          return (
            <li
              key={word.id}
              className="flex items-center gap-4 border-b border-border px-5 py-4 last:border-b-0"
            >
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="flex items-baseline gap-2">
                  <span className="font-serif text-lg font-semibold">{word.word}</span>
                  <span className="text-xs text-muted-foreground">{word.pos}</span>
                </span>
                <span className="truncate text-sm text-muted-foreground">{word.meaning}</span>
              </span>
              <span className="hidden shrink-0 text-xs text-muted-foreground sm:block">
                {word.level}
              </span>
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
