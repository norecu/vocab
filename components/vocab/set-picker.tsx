import Link from 'next/link'
import { Plus } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { WordSet } from '@/lib/vocab-store'

type SetPickerProps = {
  sets: WordSet[]
  value: string | undefined
  onChange: (id: string) => void
}

export function SetPicker({ sets, value, onChange }: SetPickerProps) {
  return (
    <div role="group" aria-label="단어 세트 선택" className="flex flex-wrap items-center gap-2">
      {sets.map((set) => {
        const selected = set.id === value
        return (
          <button
            key={set.id}
            type="button"
            onClick={() => onChange(set.id)}
            aria-pressed={selected}
            className={cn(
              'flex h-9 items-center gap-2 rounded-full px-4 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
              selected
                ? 'bg-foreground text-background'
                : 'border border-border bg-card text-muted-foreground hover:bg-secondary hover:text-foreground',
            )}
          >
            {set.name}
            <span className="text-xs tabular-nums opacity-70">{set.wordIds.length}</span>
          </button>
        )
      })}
      <Link
        href="/words?new=1"
        className="flex h-9 items-center gap-1.5 rounded-full border border-dashed border-border px-4 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <Plus className="size-3.5" aria-hidden="true" />새 세트
      </Link>
    </div>
  )
}
