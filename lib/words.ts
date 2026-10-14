import data from './words.json'

export type Word = (typeof data)[number]
export type Level = '기초' | '중급' | '고급'

export const words: Word[] = data
export const levels: Level[] = ['기초', '중급', '고급']
