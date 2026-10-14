import { Check, Search } from 'lucide-react'
import { cn } from '@/lib/utils'
import { meaningText, type Level, type Word } from '@/lib/words'

export type LevelFilter = Level | '전체'

type WordListProps = {
  words: Word[]
  activeId: number | undefined
  knownIds: Set<number>
  query: string
  level: LevelFilter
  levelOptions: LevelFilter[]
  onQueryChange: (value: string) => void
  onLevelChange: (value: LevelFilter) => void
  onSelect: (id: number) => void
}

export function WordList({
  words,
  activeId,
  knownIds,
  query,
  level,
  levelOptions,
  onQueryChange,
  onLevelChange,
  onSelect,
}: WordListProps) {
  return (
    <section aria-label="단어 목록" className="flex flex-col gap-5">
      <div className="flex flex-col gap-4">
        <div className="flex items-baseline justify-between">
          <h2 className="font-serif text-lg font-semibold">단어 목록</h2>
          <p className="text-sm text-muted-foreground tabular-nums">{words.length}개</p>
        </div>

        <label className="relative block">
          <span className="sr-only">단어 또는 뜻 검색</span>
          <Search
            className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="단어 또는 뜻 검색"
            className="h-11 w-full rounded-full border border-input bg-card pl-11 pr-4 text-sm placeholder:text-muted-foreground focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-ring/30"
          />
        </label>

        <div className="flex flex-wrap gap-2" role="group" aria-label="난이도 필터">
          {levelOptions.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => onLevelChange(option)}
              aria-pressed={level === option}
              className={cn(
                'h-8 rounded-full px-4 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-ring',
                level === option
                  ? 'bg-foreground text-background'
                  : 'border border-border bg-card text-muted-foreground hover:bg-secondary hover:text-foreground',
              )}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      {words.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border py-14 text-center text-sm text-muted-foreground">
          조건에 맞는 단어가 없어요.
        </p>
      ) : (
        <ul className="overflow-hidden rounded-2xl border border-border bg-card">
          {words.map((word) => {
            const isActive = word.id === activeId
            const isKnown = knownIds.has(word.id)
            return (
              <li key={word.id} className="border-b border-border last:border-b-0">
                <button
                  type="button"
                  onClick={() => onSelect(word.id)}
                  aria-current={isActive ? 'true' : undefined}
                  className={cn(
                    'flex w-full items-center gap-4 px-5 py-4 text-left transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring',
                    isActive ? 'bg-secondary' : 'hover:bg-muted',
                  )}
                >
                  <span
                    className={cn(
                      'h-8 w-0.5 shrink-0 rounded-full transition-colors',
                      isActive ? 'bg-primary' : 'bg-transparent',
                    )}
                    aria-hidden="true"
                  />
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="flex items-baseline gap-2">
                      <span className="font-serif text-lg font-semibold">{word.word}</span>
                      <span className="text-xs text-muted-foreground">{word.pos}</span>
                    </span>
                    <span className="truncate text-sm text-muted-foreground">{meaningText(word)}</span>
                  </span>
                  <span className="hidden shrink-0 text-xs text-muted-foreground sm:block">
                    {word.level}
                  </span>
                  <span
                    className={cn(
                      'flex size-6 shrink-0 items-center justify-center rounded-full border transition-colors',
                      isKnown
                        ? 'border-transparent bg-accent text-accent-foreground'
                        : 'border-border text-transparent',
                    )}
                  >
                    <Check className="size-3.5" aria-hidden="true" />
                    <span className="sr-only">{isKnown ? '외운 단어' : '아직 외우지 못한 단어'}</span>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
