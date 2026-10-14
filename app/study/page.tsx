import type { Metadata } from 'next'
import { StudyView } from '@/components/vocab/study-view'

export const metadata: Metadata = { title: '암기하기 — 단어장' }

export default async function StudyPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const { set } = await searchParams
  return <StudyView initialSetId={typeof set === 'string' ? set : undefined} />
}
