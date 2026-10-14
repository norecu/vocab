'use client'

import { useState } from 'react'
import { Plus } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useVocab } from '@/lib/vocab-store'
import { PageHeading } from './page-heading'
import { SetCreator } from './set-creator'
import { SetDetail } from './set-detail'

export function MySets({ initialCreating }: { initialCreating: boolean }) {
  const { sets, deleteSet } = useVocab()
  const [selectedId, setSelectedId] = useState<string | undefined>(sets[0]?.id)
  const [creating, setCreating] = useState(initialCreating)

  const selected = sets.find((set) => set.id === selectedId) ?? sets[0]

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
        />

        <nav aria-label="단어 세트" className="-mx-6 border-b border-border">
          <ul className="flex items-end gap-1 overflow-x-auto px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {sets.map((set) => {
              const active = !creating && set.id === selected?.id
              return (
                <li key={set.id} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => select(set.id)}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      '-mb-px flex items-center gap-2 border-b-2 px-4 py-3 text-sm transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring',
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
            })}
            <li className="shrink-0">
              <button
                type="button"
                onClick={() => setCreating(true)}
                aria-current={creating ? 'page' : undefined}
                className={cn(
                  '-mb-px flex items-center gap-1.5 border-b-2 px-4 py-3 text-sm transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring',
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
          onDelete={(id) => {
            deleteSet(id)
            setSelectedId(undefined)
          }}
        />
      ) : (
        <p className="rounded-2xl border border-dashed border-border py-20 text-center text-sm text-muted-foreground">
          세트를 만들어 단어장을 시작해 보세요.
        </p>
      )}
    </div>
  )
}
