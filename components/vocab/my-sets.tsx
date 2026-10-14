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
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 py-10 sm:py-14">
      <PageHeading
        eyebrow="My Vocabulary"
        title="내 단어장"
        description="단어 세트를 만들어 나만의 단어장을 꾸려 보세요. 기존 단어를 고르거나 직접 추가할 수 있어요."
        action={
          <button
            type="button"
            onClick={() => setCreating(true)}
            className="flex h-11 items-center justify-center gap-2 self-start rounded-full bg-foreground px-5 text-sm font-medium text-background transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <Plus className="size-4" aria-hidden="true" />새 단어 세트
          </button>
        }
      />

      <div className="grid gap-10 lg:grid-cols-[minmax(0,18rem)_minmax(0,1fr)] lg:items-start">
        <nav aria-label="단어 세트 목록" className="flex flex-col gap-3">
          <h2 className="font-serif text-lg font-semibold">
            세트 <span className="text-sm font-normal text-muted-foreground">{sets.length}</span>
          </h2>
          <ul className="flex flex-col gap-2">
            {sets.map((set) => {
              const active = !creating && set.id === selected?.id
              return (
                <li key={set.id}>
                  <button
                    type="button"
                    onClick={() => select(set.id)}
                    aria-current={active ? 'true' : undefined}
                    className={cn(
                      'flex w-full items-center justify-between gap-3 rounded-2xl border px-5 py-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-ring',
                      active
                        ? 'border-primary/30 bg-secondary'
                        : 'border-border bg-card hover:bg-muted',
                    )}
                  >
                    <span className="flex min-w-0 flex-col gap-0.5">
                      <span className="truncate font-serif text-base font-semibold">{set.name}</span>
                      <span className="text-xs text-muted-foreground">
                        {set.preset ? '기본 세트' : '내가 만든 세트'}
                      </span>
                    </span>
                    <span className="shrink-0 text-sm text-muted-foreground tabular-nums">
                      {set.wordIds.length}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
          {!creating && (
            <button
              type="button"
              onClick={() => setCreating(true)}
              className="flex h-12 items-center justify-center gap-2 rounded-2xl border border-dashed border-border text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
            >
              <Plus className="size-4" aria-hidden="true" />
              세트 추가
            </button>
          )}
        </nav>

        <div>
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
      </div>
    </div>
  )
}
