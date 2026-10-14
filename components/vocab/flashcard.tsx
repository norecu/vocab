'use client'

import { useState } from 'react'
import { ArrowLeft, ArrowRight, Check, RotateCw } from 'lucide-react'
import { cn } from '@/lib/utils'
import { posText, type Word } from '@/lib/words'

type FlashcardProps = {
  word: Word
  position: number
  total: number
  known: boolean
  onToggleKnown: () => void
  onPrev: () => void
  onNext: () => void
}

export function Flashcard({
  word,
  position,
  total,
  known,
  onToggleKnown,
  onPrev,
  onNext,
}: FlashcardProps) {
  const [flipped, setFlipped] = useState(false)

  const go = (action: () => void) => {
    setFlipped(false)
    action()
  }

  return (
    <section aria-label="플래시카드" className="flex flex-col gap-5">
      <div className="flex items-baseline justify-between">
        <h2 className="font-serif text-lg font-semibold">오늘의 카드</h2>
        <p className="text-sm text-muted-foreground tabular-nums">
          {position} / {total}
        </p>
      </div>

      <button
        type="button"
        onClick={() => setFlipped((value) => !value)}
        aria-pressed={flipped}
        aria-label={flipped ? '카드 앞면 보기' : '카드 뒷면 보기'}
        className="group relative aspect-[4/3] w-full rounded-3xl [perspective:1400px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
      >
        <div
          className={cn(
            'relative h-full w-full transition-transform duration-500 ease-out [transform-style:preserve-3d] motion-reduce:transition-none',
            flipped && '[transform:rotateY(180deg)]',
          )}
        >
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 rounded-3xl border border-border bg-card px-8 text-center shadow-[0_1px_0_oklch(1_0_0),0_24px_48px_-28px_oklch(0.4_0.08_50/0.35)] [backface-visibility:hidden]">
            <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium tracking-wide text-secondary-foreground">
              {posText(word)}
            </span>
            <p className="font-serif text-5xl font-semibold tracking-tight text-balance sm:text-6xl">
              {word.word}
            </p>
            {word.ipa && <p className="text-base text-muted-foreground">{word.ipa}</p>}
            <span className="absolute bottom-5 flex items-center gap-1.5 text-xs text-muted-foreground">
              <RotateCw className="size-3.5" aria-hidden="true" />
              눌러서 뜻 보기
            </span>
          </div>

          <div className="absolute inset-0 flex flex-col items-center justify-center gap-5 rounded-3xl border border-primary/20 bg-primary px-8 text-center text-primary-foreground shadow-[0_24px_48px_-28px_oklch(0.4_0.12_38/0.6)] [backface-visibility:hidden] [transform:rotateY(180deg)]">
            <div className="flex flex-col gap-4">
              {word.senses.map((sense, index) => (
                <div key={`${sense.pos}-${index}`} className="flex flex-col items-center gap-1.5">
                  <span className="rounded-full bg-primary-foreground/15 px-2.5 py-0.5 text-xs">
                    {sense.pos}
                  </span>
                  {sense.meanings.map((meaning) => (
                    <p
                      key={meaning}
                      className="font-serif text-2xl font-semibold text-balance sm:text-3xl"
                    >
                      {meaning}
                    </p>
                  ))}
                </div>
              ))}
            </div>
            {word.example && (
              <>
                <div className="h-px w-12 bg-primary-foreground/40" />
                <div className="flex flex-col gap-1.5">
                  <p className="text-base italic text-pretty">{word.example}</p>
                  <p className="text-sm text-primary-foreground/80 text-pretty">
                    {word.translation}
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      </button>

      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => go(onPrev)}
          aria-label="이전 단어"
          className="flex size-11 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-ring"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={onToggleKnown}
          aria-pressed={known}
          className={cn(
            'flex h-11 flex-1 items-center justify-center gap-2 rounded-full border text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-ring',
            known
              ? 'border-transparent bg-accent text-accent-foreground'
              : 'border-border bg-card text-foreground hover:bg-secondary',
          )}
        >
          <Check className="size-4" aria-hidden="true" />
          {known ? '외웠어요' : '외웠다고 표시'}
        </button>

        <button
          type="button"
          onClick={() => go(onNext)}
          aria-label="다음 단어"
          className="flex size-11 items-center justify-center rounded-full bg-foreground text-background transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <ArrowRight className="size-4" aria-hidden="true" />
        </button>
      </div>
    </section>
  )
}
