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
import { levels, words as baseWords, type Level, type Word } from './words'

export type WordSet = {
  id: string
  name: string
  description: string
  wordIds: number[]
  preset: boolean
}

export type NewWordInput = { word: string; meanings: string[]; level: Level }

export type NewSetInput = {
  name: string
  description: string
  wordIds: number[]
  newWords: NewWordInput[]
}

type VocabContextValue = {
  words: Word[]
  sets: WordSet[]
  knownIds: Set<number>
  toggleKnown: (id: number) => void
  createSet: (input: NewSetInput) => string
  deleteSet: (id: string) => void
  getSetWords: (id: string) => Word[]
}

const presetMeta: Record<Level, { name: string; description: string }> = {
  기초: { name: '기초 다지기', description: '일상에서 자주 만나는 기본 어휘' },
  중급: { name: '중급 확장', description: '표현의 폭을 넓혀 주는 중급 어휘' },
  고급: { name: '고급 어휘', description: '글과 대화에 깊이를 더하는 고급 어휘' },
}

function buildPresetSets(): WordSet[] {
  return levels
    .map((level) => ({
      id: `preset-${level}`,
      name: presetMeta[level].name,
      description: presetMeta[level].description,
      wordIds: baseWords.filter((word) => word.level === level).map((word) => word.id),
      preset: true,
    }))
    .filter((set) => set.wordIds.length > 0)
}

const VocabContext = createContext<VocabContextValue | null>(null)

export function VocabProvider({ children }: { children: ReactNode }) {
  const [words, setWords] = useState<Word[]>(baseWords)
  const [sets, setSets] = useState<WordSet[]>(buildPresetSets)
  const [knownIds, setKnownIds] = useState<Set<number>>(() => new Set())
  const nextWordId = useRef(1000)
  const nextSetId = useRef(1)

  const wordsById = useMemo(() => new Map(words.map((word) => [word.id, word])), [words])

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
      meanings: entry.meanings.map((meaning) => meaning.trim()).filter(Boolean),
      level: entry.level,
      ipa: '',
      pos: '직접 추가',
      example: '',
      translation: '',
    }))
    const id = `set-${nextSetId.current++}`
    setWords((previous) => [...previous, ...created])
    setSets((previous) => [
      ...previous,
      {
        id,
        name: input.name.trim(),
        description: input.description.trim(),
        wordIds: [...input.wordIds, ...created.map((word) => word.id)],
        preset: false,
      },
    ])
    return id
  }, [])

  const deleteSet = useCallback((id: string) => {
    setSets((previous) => previous.filter((set) => set.id !== id || set.preset))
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
    () => ({ words, sets, knownIds, toggleKnown, createSet, deleteSet, getSetWords }),
    [words, sets, knownIds, toggleKnown, createSet, deleteSet, getSetWords],
  )

  return <VocabContext.Provider value={value}>{children}</VocabContext.Provider>
}

export function useVocab() {
  const context = useContext(VocabContext)
  if (!context) throw new Error('useVocab must be used within VocabProvider')
  return context
}
