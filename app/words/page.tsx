import type { Metadata } from 'next'
import { MySets } from '@/components/vocab/my-sets'

export const metadata: Metadata = { title: '내 단어장 — 단어장' }

export default async function WordsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const { new: isNew } = await searchParams
  return <MySets initialCreating={isNew === '1'} />
}
