import data from './words.json'

export type Level = '기초' | '중급' | '고급'

export type Word = {
  id: number
  word: string
  ipa: string
  pos: string
  meaning: string
  example: string
  translation: string
  level: Level
}

export const words = data as Word[]
export const levels: Level[] = ['기초', '중급', '고급']
