'use client'

import { useMemo, useState } from 'react'
import { levels, words as allWords } from '@/lib/words'
import { Flashcard } from './flashcard'
import { VocabHeader } from './vocab-header'
import { WordList, type LevelFilter } from './word-list'

const levelOptions: LevelFilter[] = ['전체', ...levels]

export function VocabApp() {
  const [query, setQuery] = useState('')
  const [level, setLevel] = useState<LevelFilter>('전체')
  const [activeId, setActiveId] = useState<number>(allWords[0].id)
  const [knownIds, setKnownIds] = useState<Set<number>>(() => new Set())

  const filtered = useMemo(() => {
    const keyword = query.trim().toLowerCase()
    return allWords.filter((word) => {
      const matchesLevel = level === '전체' || word.level === level
      const matchesQuery =
        keyword === '' ||
        word.word.toLowerCase().includes(keyword) ||
        word.meaning.includes(keyword)
      return matchesLevel && matchesQuery
    })
  }, [query, level])

  const activeIndex = filtered.findIndex((word) => word.id === activeId)
  const current = filtered[activeIndex === -1 ? 0 : activeIndex]
  const currentIndex = activeIndex === -1 ? 0 : activeIndex

  const move = (step: number) => {
    if (filtered.length === 0) return
    const next = (currentIndex + step + filtered.length) % filtered.length
    setActiveId(filtered[next].id)
  }

  const toggleKnown = () => {
    if (!current) return
    setKnownIds((previous) => {
      const next = new Set(previous)
      if (next.has(current.id)) next.delete(current.id)
      else next.add(current.id)
      return next
    })
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 py-12 sm:py-16">
      <VocabHeader known={knownIds.size} total={allWords.length} />

      <div className="grid gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:items-start">
        <div className="lg:sticky lg:top-8 lg:order-2">
          {current ? (
            <Flashcard
              key={current.id}
              word={current}
              position={currentIndex + 1}
              total={filtered.length}
              known={knownIds.has(current.id)}
              onToggleKnown={toggleKnown}
              onPrev={() => move(-1)}
              onNext={() => move(1)}
            />
          ) : (
            <div className="flex aspect-[4/3] items-center justify-center rounded-3xl border border-dashed border-border text-sm text-muted-foreground">
              보여줄 카드가 없어요.
            </div>
          )}
        </div>

        <div className="lg:order-1">
          <WordList
            words={filtered}
            activeId={current?.id}
            knownIds={knownIds}
            query={query}
            level={level}
            levelOptions={levelOptions}
            onQueryChange={setQuery}
            onLevelChange={setLevel}
            onSelect={setActiveId}
          />
        </div>
      </div>
    </div>
  )
}
