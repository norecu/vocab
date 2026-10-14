import type { Metadata } from 'next'
import { GameView } from '@/components/vocab/game-view'

export const metadata: Metadata = { title: '게임 — 단어장' }

export default async function GamePage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const { set } = await searchParams
  return <GameView initialSetId={typeof set === 'string' ? set : undefined} />
}
