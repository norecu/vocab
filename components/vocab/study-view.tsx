'use client'

import { useMemo, useState } from 'react'
import { levels, meaningText } from '@/lib/words'
import { useVocab } from '@/lib/vocab-store'
import { Flashcard } from './flashcard'
import { PageHeading } from './page-heading'
import { SetPicker } from './set-picker'
import { WordList, type LevelFilter } from './word-list'

const levelOptions: LevelFilter[] = ['전체', ...levels]

export function StudyView({ initialSetId }: { initialSetId?: string }) {
  const { sets, knownIds, toggleKnown, getSetWords } = useVocab()
  const [setId, setSetId] = useState<string | undefined>(
    () => sets.find((set) => set.id === initialSetId)?.id ?? sets[0]?.id,
  )
  const [query, setQuery] = useState('')
  const [level, setLevel] = useState<LevelFilter>('전체')
  const [activeId, setActiveId] = useState<number | undefined>(undefined)

  const currentSet = sets.find((set) => set.id === setId) ?? sets[0]

  const filtered = useMemo(() => {
    if (!currentSet) return []
    const keyword = query.trim().toLowerCase()
    return getSetWords(currentSet.id).filter((word) => {
      const matchesLevel = level === '전체' || word.level === level
      const matchesQuery =
        keyword === '' ||
        word.word.toLowerCase().includes(keyword) ||
        meaningText(word).includes(keyword)
      return matchesLevel && matchesQuery
    })
  }, [currentSet, getSetWords, query, level])

  const foundIndex = filtered.findIndex((word) => word.id === activeId)
  const currentIndex = foundIndex === -1 ? 0 : foundIndex
  const current = filtered[currentIndex]

  const changeSet = (id: string) => {
    setSetId(id)
    setActiveId(undefined)
    setQuery('')
    setLevel('전체')
  }

  const move = (step: number) => {
    if (filtered.length === 0) return
    const next = (currentIndex + step + filtered.length) % filtered.length
    setActiveId(filtered[next].id)
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-10 sm:py-14">
      <PageHeading
        eyebrow="Study"
        title="암기하기"
        description="카드를 눌러 뜻을 확인하고, 외운 단어는 표시해 두세요."
      />

      <SetPicker sets={sets} value={currentSet?.id} onChange={changeSet} />

      <div className="grid gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:items-start">
        <div className="lg:sticky lg:top-24 lg:order-2">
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
