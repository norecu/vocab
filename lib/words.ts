import data from './words.json'

export type Sense = {
  pos: string
  meanings: string[]
}

export type Word = {
  id: number
  word: string
  ipa: string
  senses: Sense[]
  example: string
  translation: string
}

export const words = data as Word[]

export const partsOfSpeech = ['명사', '동사', '형용사', '부사', '기타'] as const

const posAbbreviations: Record<string, string> = {
  명사: 'n.',
  동사: 'v.',
  형용사: 'adj.',
  부사: 'adv.',
  대명사: 'pron.',
  전치사: 'prep.',
  접속사: 'conj.',
  감탄사: 'interj.',
  기타: 'etc.',
}

export const posAbbr = (pos: string) => posAbbreviations[pos] ?? pos

export const meaningText = (word: Word) =>
  word.senses.flatMap((sense) => sense.meanings).join(', ')

export const posText = (word: Word) =>
  [...new Set(word.senses.map((sense) => sense.pos))].join(' · ')
