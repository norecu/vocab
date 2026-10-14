'use client'

import { useState } from 'react'
import { Plus } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useVocab, type WordSet } from '@/lib/vocab-store'
import { PageHeading } from './page-heading'
import { SetCreator } from './set-creator'
import { SetDetail, type HideMode } from './set-detail'

const tabClass =
  '-mb-px flex items-center gap-2 border-b-2 px-4 py-3 text-sm transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring'

function SetTab({ set, active, onSelect }: { set: WordSet; active: boolean; onSelect: () => void }) {
  return (
    <li className="shrink-0">
      <button
        type="button"
        onClick={onSelect}
        aria-current={active ? 'page' : undefined}
        className={cn(
          tabClass,
          active
            ? 'border-foreground font-semibold text-foreground'
            : 'border-transparent text-muted-foreground hover:text-foreground',
        )}
      >
        <span className="whitespace-nowrap">{set.name}</span>
        <span
          className={cn(
            'rounded-full px-2 py-0.5 text-xs tabular-nums',
            active ? 'bg-foreground text-background' : 'bg-secondary',
          )}
        >
          {set.wordIds.length}
        </span>
      </button>
    </li>
  )
}

export function MySets({ initialCreating }: { initialCreating: boolean }) {
  const { sets, deleteSet } = useVocab()
  const [selectedId, setSelectedId] = useState<string | undefined>(sets[0]?.id)
  const [creating, setCreating] = useState(initialCreating)
  const [hideMode, setHideMode] = useState<HideMode>('off')

  const selected = sets.find((set) => set.id === selectedId) ?? sets[0]
  const lockedSets = sets.filter((set) => set.locked)
  const customSets = sets.filter((set) => !set.locked)

  const select = (id: string) => {
    setSelectedId(id)
    setCreating(false)
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-6 py-10 sm:py-14">
      <div className="flex flex-col gap-6">
        <PageHeading
          eyebrow="My Vocabulary"
          title="내 단어장"
          description="세트를 탭으로 오가며 단어를 훑어보고, 가리기로 스스로 점검해 보세요."
          divider={false}
        />

        <nav aria-label="단어 세트" className="-mx-6 border-b border-border">
          <ul className="flex items-end gap-1 overflow-x-auto px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {lockedSets.map((set) => (
              <SetTab
                key={set.id}
                set={set}
                active={!creating && set.id === selected?.id}
                onSelect={() => select(set.id)}
              />
            ))}
            <li aria-hidden="true" className="mx-2 mb-3 h-5 w-px shrink-0 bg-border" />
            {customSets.map((set) => (
              <SetTab
                key={set.id}
                set={set}
                active={!creating && set.id === selected?.id}
                onSelect={() => select(set.id)}
              />
            ))}
            <li className="shrink-0">
              <button
                type="button"
                onClick={() => setCreating(true)}
                aria-current={creating ? 'page' : undefined}
                className={cn(
                  tabClass,
                  'gap-1.5',
                  creating
                    ? 'border-foreground font-semibold text-foreground'
                    : 'border-transparent text-muted-foreground hover:text-foreground',
                )}
              >
                <Plus className="size-4" aria-hidden="true" />새 세트
              </button>
            </li>
          </ul>
        </nav>
      </div>

      {creating ? (
        <SetCreator
          onCreated={(id) => {
            setSelectedId(id)
            setCreating(false)
          }}
          onCancel={() => setCreating(false)}
        />
      ) : selected ? (
        <SetDetail
          key={selected.id}
          set={selected}
          hideMode={hideMode}
          onHideModeChange={setHideMode}
          onDelete={(id) => {
            deleteSet(id)
            setSelectedId(undefined)
          }}
        />
      ) : null}
    </div>
  )
}
