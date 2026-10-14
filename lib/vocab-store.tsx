'use client'

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { words as baseWords, type Sense, type Word } from './words'

export const ALL_SET_ID = 'all'

export type WordSet = {
  id: string
  name: string
  description: string
  wordIds: number[]
  locked: boolean
}

export type NewWordInput = { word: string; senses: Sense[] }

export type NewSetInput = {
  name: string
  description: string
  wordIds: number[]
  newWords: NewWordInput[]
}

export type SetUpdate = {
  name: string
  description: string
  wordIds: number[]
}

type StoredSet = Omit<WordSet, 'locked'>

type VocabContextValue = {
  words: Word[]
  sets: WordSet[]
  knownIds: Set<number>
  toggleKnown: (id: number) => void
  createSet: (input: NewSetInput) => string
  updateSet: (id: string, update: SetUpdate) => void
  deleteSet: (id: string) => void
  getSetWords: (id: string) => Word[]
}

const VocabContext = createContext<VocabContextValue | null>(null)

export function VocabProvider({ children }: { children: ReactNode }) {
  const [words, setWords] = useState<Word[]>(baseWords)
  const [customSets, setCustomSets] = useState<StoredSet[]>([])
  const [knownIds, setKnownIds] = useState<Set<number>>(() => new Set())
  const nextWordId = useRef(1000)
  const nextSetId = useRef(1)

  const wordsById = useMemo(() => new Map(words.map((word) => [word.id, word])), [words])

  const sets = useMemo<WordSet[]>(
    () => [
      {
        id: ALL_SET_ID,
        name: '전체',
        description: '내가 가진 모든 단어가 모여 있어요.',
        wordIds: words.map((word) => word.id),
        locked: true,
      },
      ...customSets.map((set) => ({ ...set, locked: false })),
    ],
    [words, customSets],
  )

  const toggleKnown = useCallback((id: number) => {
    setKnownIds((previous) => {
      const next = new Set(previous)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }, [])

  const createSet = useCallback((input: NewSetInput) => {
    const created: Word[] = input.newWords.map((entry) => ({
      id: nextWordId.current++,
      word: entry.word.trim(),
      senses: entry.senses,
      ipa: '',
      example: '',
      translation: '',
    }))
    const id = `set-${nextSetId.current++}`
    setWords((previous) => [...previous, ...created])
    setCustomSets((previous) => [
      ...previous,
      {
        id,
        name: input.name.trim(),
        description: input.description.trim(),
        wordIds: [...input.wordIds, ...created.map((word) => word.id)],
      },
    ])
    return id
  }, [])

  const updateSet = useCallback((id: string, update: SetUpdate) => {
    setCustomSets((previous) =>
      previous.map((set) =>
        set.id === id
          ? {
              ...set,
              name: update.name.trim(),
              description: update.description.trim(),
              wordIds: update.wordIds,
            }
          : set,
      ),
    )
  }, [])

  const deleteSet = useCallback((id: string) => {
    setCustomSets((previous) => previous.filter((set) => set.id !== id))
  }, [])

  const getSetWords = useCallback(
    (id: string) => {
      const set = sets.find((item) => item.id === id)
      if (!set) return []
      return set.wordIds.flatMap((wordId) => {
        const word = wordsById.get(wordId)
        return word ? [word] : []
      })
    },
    [sets, wordsById],
  )

  const value = useMemo<VocabContextValue>(
    () => ({
      words,
      sets,
      knownIds,
      toggleKnown,
      createSet,
      updateSet,
      deleteSet,
      getSetWords,
    }),
    [words, sets, knownIds, toggleKnown, createSet, updateSet, deleteSet, getSetWords],
  )

  return <VocabContext.Provider value={value}>{children}</VocabContext.Provider>
}

export function useVocab() {
  const context = useContext(VocabContext)
  if (!context) throw new Error('useVocab must be used within VocabProvider')
  return context
}
