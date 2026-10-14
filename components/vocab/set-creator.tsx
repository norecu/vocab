'use client'

import { useMemo, useState } from 'react'
import { Plus, Search, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useVocab, type NewWordInput } from '@/lib/vocab-store'
import { meaningText, partsOfSpeech, type Sense } from '@/lib/words'

type SetCreatorProps = {
  onCreated: (id: string) => void
  onCancel: () => void
}

function withMeaning(senses: Sense[], pos: string, meaning: string): Sense[] {
  if (senses.some((sense) => sense.pos === pos && sense.meanings.includes(meaning))) return senses
  if (senses.some((sense) => sense.pos === pos)) {
    return senses.map((sense) =>
      sense.pos === pos ? { ...sense, meanings: [...sense.meanings, meaning] } : sense,
    )
  }
  return [...senses, { pos, meanings: [meaning] }]
}

const fieldClass =
  'h-11 w-full rounded-xl border border-input bg-card px-4 text-sm placeholder:text-muted-foreground focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-ring/30'

export function SetCreator({ onCreated, onCancel }: SetCreatorProps) {
  const { words, createSet } = useVocab()
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [selected, setSelected] = useState<Set<number>>(() => new Set())
  const [query, setQuery] = useState('')
  const [pending, setPending] = useState<NewWordInput[]>([])
  const [draftWord, setDraftWord] = useState('')
  const [draftMeaning, setDraftMeaning] = useState('')
  const [draftSenses, setDraftSenses] = useState<Sense[]>([])
  const [draftPos, setDraftPos] = useState<string>(partsOfSpeech[0])

  const filtered = useMemo(() => {
    const keyword = query.trim().toLowerCase()
    if (keyword === '') return words
    return words.filter(
      (word) => word.word.toLowerCase().includes(keyword) || meaningText(word).includes(keyword),
    )
  }, [words, query])

  const total = selected.size + pending.length
  const canSubmit = name.trim() !== '' && total > 0
  const canAddMeaning = draftMeaning.trim() !== ''
  const canAddDraft = draftWord.trim() !== '' && (draftSenses.length > 0 || canAddMeaning)
  const draftChips = draftSenses.flatMap((sense) =>
    sense.meanings.map((meaning) => ({ pos: sense.pos, meaning })),
  )

  const toggleWord = (id: number) => {
    setSelected((previous) => {
      const next = new Set(previous)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const addMeaning = () => {
    const value = draftMeaning.trim()
    if (value === '') return
    setDraftSenses((previous) => withMeaning(previous, draftPos, value))
    setDraftMeaning('')
  }

  const addDraft = () => {
    if (!canAddDraft) return
    const value = draftMeaning.trim()
    const senses = value !== '' ? withMeaning(draftSenses, draftPos, value) : draftSenses
    setPending((previous) => [...previous, { word: draftWord, senses }])
    setDraftWord('')
    setDraftMeaning('')
    setDraftSenses([])
  }

  const removeChip = (pos: string, meaning: string) => {
    setDraftSenses((previous) =>
      previous
        .map((sense) =>
          sense.pos === pos
            ? { ...sense, meanings: sense.meanings.filter((item) => item !== meaning) }
            : sense,
        )
        .filter((sense) => sense.meanings.length > 0),
    )
  }

  const submit = () => {
    if (!canSubmit) return
    const id = createSet({
      name,
      description,
      wordIds: [...selected],
      newWords: pending,
    })
    onCreated(id)
  }

  return (
    <section aria-label="새 단어 세트 만들기" className="flex flex-col gap-8">
      <div className="flex items-baseline justify-between">
        <h2 className="font-serif text-2xl font-semibold">새 단어 세트</h2>
        <button
          type="button"
          onClick={onCancel}
          className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-ring"
        >
          취소
        </button>
      </div>

      <div className="flex flex-col gap-4">
        <label className="flex flex-col gap-2">
          <span className="text-sm font-medium">세트 이름</span>
          <input
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="예: 토익 필수 단어"
            maxLength={30}
            className={fieldClass}
          />
        </label>
        <label className="flex flex-col gap-2">
          <span className="text-sm font-medium">
            설명 <span className="font-normal text-muted-foreground">(선택)</span>
          </span>
          <input
            type="text"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="이 세트를 한 줄로 소개해 주세요"
            maxLength={60}
            className={fieldClass}
          />
        </label>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex items-baseline justify-between">
          <h3 className="text-sm font-medium">단어 고르기</h3>
          <p className="text-sm text-muted-foreground tabular-nums">{selected.size}개 선택</p>
        </div>
        <label className="relative block">
          <span className="sr-only">단어 검색</span>
          <Search
            className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="단어 또는 뜻 검색"
            className={cn(fieldClass, 'rounded-full pl-11')}
          />
        </label>
        <ul className="max-h-72 overflow-y-auto rounded-2xl border border-border bg-card">
          {filtered.length === 0 ? (
            <li className="py-10 text-center text-sm text-muted-foreground">
              조건에 맞는 단어가 없어요.
            </li>
          ) : (
            filtered.map((word) => (
              <li key={word.id} className="border-b border-border last:border-b-0">
                <label className="flex cursor-pointer items-center gap-4 px-5 py-3 transition-colors hover:bg-muted has-[:checked]:bg-secondary">
                  <input
                    type="checkbox"
                    checked={selected.has(word.id)}
                    onChange={() => toggleWord(word.id)}
                    className="size-4 shrink-0 accent-primary"
                  />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="font-serif text-base font-semibold">{word.word}</span>
                    <span className="truncate text-sm text-muted-foreground">{meaningText(word)}</span>
                  </span>
                </label>
              </li>
            ))
          )}
        </ul>
      </div>

      <div className="flex flex-col gap-4">
        <h3 className="text-sm font-medium">직접 단어 추가</h3>
        <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              type="text"
              value={draftWord}
              onChange={(event) => setDraftWord(event.target.value)}
              placeholder="단어 (영어)"
              aria-label="추가할 단어"
              className={fieldClass}
            />
            <div className="flex gap-2">
              <input
                type="text"
                value={draftMeaning}
                onChange={(event) => setDraftMeaning(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key !== 'Enter') return
                  if (event.nativeEvent.isComposing || event.keyCode === 229) return
                  event.preventDefault()
                  addMeaning()
                }}
                placeholder="뜻 입력 후 Enter로 뜻 추가"
                aria-label="추가할 단어의 뜻"
                className={fieldClass}
              />
              <button
                type="button"
                onClick={addMeaning}
                disabled={!canAddMeaning}
                className="h-11 shrink-0 rounded-xl border border-border px-4 text-sm transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
              >
                뜻 추가
              </button>
            </div>
          </div>
          {draftChips.length > 0 && (
            <ul className="flex flex-wrap gap-2" aria-label="추가한 뜻">
              {draftChips.map(({ pos, meaning }) => (
                <li
                  key={`${pos}-${meaning}`}
                  className="flex items-center gap-1.5 rounded-full border border-border bg-secondary py-1 pl-3 pr-1.5 text-sm"
                >
                  <span className="text-xs text-muted-foreground">{pos}</span>
                  <span>{meaning}</span>
                  <button
                    type="button"
                    onClick={() => removeChip(pos, meaning)}
                    aria-label={`${meaning} 뜻 삭제`}
                    className="flex size-5 items-center justify-center rounded-full hover:bg-foreground/10 focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    <X className="size-3" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2" role="group" aria-label="품사">
              {partsOfSpeech.map((pos) => (
                <button
                  key={pos}
                  type="button"
                  onClick={() => setDraftPos(pos)}
                  aria-pressed={draftPos === pos}
                  className={cn(
                    'h-8 rounded-full px-4 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-ring',
                    draftPos === pos
                      ? 'bg-foreground text-background'
                      : 'border border-border text-muted-foreground hover:bg-secondary hover:text-foreground',
                  )}
                >
                  {pos}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={addDraft}
              disabled={!canAddDraft}
              className="flex h-9 items-center gap-1.5 rounded-full border border-border px-4 text-sm transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
            >
              <Plus className="size-3.5" aria-hidden="true" />
              추가
            </button>
          </div>
        </div>

        {pending.length > 0 && (
          <ul className="flex flex-wrap gap-2" aria-label="직접 추가한 단어">
            {pending.map((entry, index) => (
              <li
                key={`${entry.word}-${index}`}
                className="flex items-center gap-2 rounded-full bg-accent py-1.5 pl-4 pr-2 text-sm text-accent-foreground"
              >
                <span className="font-medium">{entry.word}</span>
                <span className="opacity-70">{entry.senses.flatMap((sense) => sense.meanings).join(', ')}</span>
                <button
                  type="button"
                  onClick={() => setPending((previous) => previous.filter((_, i) => i !== index))}
                  aria-label={`${entry.word} 삭제`}
                  className="flex size-5 items-center justify-center rounded-full hover:bg-accent-foreground/10 focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <X className="size-3" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="flex items-center justify-between gap-4 border-t border-border pt-6">
        <p className="text-sm text-muted-foreground tabular-nums">총 {total}개 단어</p>
        <button
          type="button"
          onClick={submit}
          disabled={!canSubmit}
          className="h-11 rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-40"
        >
          세트 만들기
        </button>
      </div>
    </section>
  )
}
