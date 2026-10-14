'use client'

import {
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from 'react'
import { GripVertical } from 'lucide-react'
import { cn } from '@/lib/utils'
import { meaningText } from '@/lib/words'
import { useVocab } from '@/lib/vocab-store'
import { Flashcard } from './flashcard'
import { PageHeading } from './page-heading'
import { SetPicker } from './set-picker'
import { WordList } from './word-list'

const MIN_LIST_WIDTH = 240
const MIN_CARD_WIDTH = 280
const HANDLE_WIDTH = 40
const KEY_STEP = 24

export function StudyView({ initialSetId }: { initialSetId?: string }) {
  const { sets, knownIds, toggleKnown, getSetWords } = useVocab()
  const [setId, setSetId] = useState<string | undefined>(
    () => sets.find((set) => set.id === initialSetId)?.id ?? sets[0]?.id,
  )
  const [query, setQuery] = useState('')
  const [activeId, setActiveId] = useState<number | undefined>(undefined)
  const [listWidth, setListWidth] = useState<number | null>(null)
  const [dragging, setDragging] = useState(false)

  const layoutRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  const currentSet = sets.find((set) => set.id === setId) ?? sets[0]

  const filtered = useMemo(() => {
    if (!currentSet) return []
    const keyword = query.trim().toLowerCase()
    return getSetWords(currentSet.id).filter(
      (word) =>
        keyword === '' ||
        word.word.toLowerCase().includes(keyword) ||
        meaningText(word).includes(keyword),
    )
  }, [currentSet, getSetWords, query])

  const foundIndex = filtered.findIndex((word) => word.id === activeId)
  const currentIndex = foundIndex === -1 ? 0 : foundIndex
  const current = filtered[currentIndex]

  const changeSet = (id: string) => {
    setSetId(id)
    setActiveId(undefined)
    setQuery('')
  }

  const move = (step: number) => {
    if (filtered.length === 0) return
    const next = (currentIndex + step + filtered.length) % filtered.length
    setActiveId(filtered[next].id)
  }

  const clampListWidth = (width: number) => {
    const total = layoutRef.current?.clientWidth ?? 0
    const max = Math.max(total - HANDLE_WIDTH - MIN_CARD_WIDTH, MIN_LIST_WIDTH)
    return Math.round(Math.min(Math.max(width, MIN_LIST_WIDTH), max))
  }

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId)
    setDragging(true)
  }

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!dragging || !layoutRef.current) return
    const left = layoutRef.current.getBoundingClientRect().left
    setListWidth(clampListWidth(event.clientX - left - HANDLE_WIDTH / 2))
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const width = listRef.current?.offsetWidth ?? MIN_LIST_WIDTH
    if (event.key === 'ArrowLeft') setListWidth(clampListWidth(width - KEY_STEP))
    else if (event.key === 'ArrowRight') setListWidth(clampListWidth(width + KEY_STEP))
    else if (event.key === 'Home') setListWidth(clampListWidth(0))
    else if (event.key === 'End') setListWidth(clampListWidth(Number.MAX_SAFE_INTEGER))
    else return
    event.preventDefault()
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-10 sm:py-14">
      <PageHeading
        eyebrow="Study"
        title="암기하기"
        description="카드를 눌러 뜻을 확인하고, 외운 단어는 표시해 두세요."
      />

      <SetPicker sets={sets} value={currentSet?.id} onChange={changeSet} />

      <div
        ref={layoutRef}
        style={{ '--list-width': listWidth === null ? '48%' : `${listWidth}px` } as CSSProperties}
        className={cn(
          'flex flex-col gap-8 lg:flex-row-reverse lg:items-start lg:gap-0',
          dragging && 'select-none',
        )}
      >
        <div className="min-w-0 lg:sticky lg:top-24 lg:min-w-70 lg:flex-1">
          {current ? (
            <Flashcard
              key={current.id}
              word={current}
              position={currentIndex + 1}
              total={filtered.length}
              known={knownIds.has(current.id)}
              onToggleKnown={() => toggleKnown(current.id)}
              onPrev={() => move(-1)}
              onNext={() => move(1)}
            />
          ) : (
            <div className="flex aspect-[4/3] items-center justify-center rounded-3xl border border-dashed border-border text-sm text-muted-foreground">
              보여줄 카드가 없어요.
            </div>
          )}
        </div>

        <div
          role="separator"
          aria-orientation="vertical"
          aria-label="단어 목록과 카드 너비 조절"
          aria-valuemin={MIN_LIST_WIDTH}
          aria-valuenow={listWidth ?? undefined}
          tabIndex={0}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={() => setDragging(false)}
          onPointerCancel={() => setDragging(false)}
          onKeyDown={handleKeyDown}
          onDoubleClick={() => setListWidth(null)}
          className="group relative hidden w-10 shrink-0 cursor-col-resize touch-none self-stretch justify-center outline-none lg:flex"
        >
          <span
            aria-hidden="true"
            className={cn(
              'absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-border transition-colors group-hover:bg-primary/60 group-focus-visible:bg-primary',
              dragging && 'bg-primary',
            )}
          />
          <div className="sticky top-[40vh] flex h-fit flex-col items-center">
            {dragging && listWidth !== null && (
              <span className="absolute -top-9 rounded-full bg-foreground px-2.5 py-1 text-xs font-medium text-background tabular-nums">
                {listWidth}px
              </span>
            )}
            <span
              className={cn(
                'flex h-10 w-5 items-center justify-center rounded-full border border-border bg-card text-muted-foreground shadow-sm transition-colors group-hover:border-primary/60 group-hover:text-primary group-focus-visible:border-primary group-focus-visible:text-primary',
                dragging && 'border-primary text-primary',
              )}
            >
              <GripVertical className="size-3.5" aria-hidden="true" />
            </span>
          </div>
        </div>

        <div ref={listRef} className="min-w-0 lg:w-[var(--list-width)] lg:min-w-60 lg:shrink">
          <WordList
            words={filtered}
            activeId={current?.id}
            knownIds={knownIds}
            query={query}
            onQueryChange={setQuery}
            onSelect={setActiveId}
          />
        </div>
      </div>
    </div>
  )
}
