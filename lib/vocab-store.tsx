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

const seedSets: StoredSet[] = [
  {
    id: 'set-1',
    name: '성격과 태도',
    description: '사람의 성향을 묘사할 때 자주 쓰는 형용사 모음.',
    wordIds: [3, 4, 9, 10, 11, 13, 16],
  },
  {
    id: 'set-2',
    name: '감정과 분위기',
    description: '글의 정서와 장면의 분위기를 표현하는 단어들.',
    wordIds: [1, 7, 14, 15],
  },
  {
    id: 'set-3',
    name: '여러 뜻을 가진 단어',
    description: '품사와 뜻이 여러 개라 헷갈리기 쉬운 단어.',
    wordIds: [17, 18],
  },
  {
    id: 'set-4',
    name: '시험 고난도',
    description: '독해에서 자주 막히는 어려운 단어.',
    wordIds: [2, 5, 6, 8, 12],
  },
]

type VocabContextValue = {
  words: Word[]
  sets: WordSet[]
  knownIds: Set<number>
  starredIds: Set<number>
  toggleStarred: (id: number) => void
  toggleKnown: (id: number) => void
  createSet: (input: NewSetInput) => string
  updateSet: (id: string, update: SetUpdate) => void
  deleteSet: (id: string) => void
  getSetWords: (id: string) => Word[]
}

const VocabContext = createContext<VocabContextValue | null>(null)

export function VocabProvider({ children }: { children: ReactNode }) {
  const [words, setWords] = useState<Word[]>(baseWords)
  const [customSets, setCustomSets] = useState<StoredSet[]>(seedSets)
  const [knownIds, setKnownIds] = useState<Set<number>>(() => new Set())
  const [starredIds, setStarredIds] = useState<Set<number>>(() => new Set())
  const nextWordId = useRef(1000)
  const nextSetId = useRef(seedSets.length + 1)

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

  const toggleStarred = useCallback((id: number) => {
    setStarredIds((previous) => {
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
      starredIds,
      toggleStarred,
      toggleKnown,
      createSet,
      updateSet,
      deleteSet,
      getSetWords,
    }),
    [
      words,
      sets,
      knownIds,
      starredIds,
      toggleStarred,
      toggleKnown,
      createSet,
      updateSet,
      deleteSet,
      getSetWords,
    ],
  )

  return <VocabContext.Provider value={value}>{children}</VocabContext.Provider>
}

export function useVocab() {
  const context = useContext(VocabContext)
  if (!context) throw new Error('useVocab must be used within VocabProvider')
  return context
}
