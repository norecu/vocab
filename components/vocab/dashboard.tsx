'use client'

import Link from 'next/link'
import { ArrowRight, BookOpenCheck, Gamepad2, Plus } from 'lucide-react'
import { useVocab } from '@/lib/vocab-store'
import { PageHeading } from './page-heading'

export function Dashboard() {
  const { words, sets, knownIds, starredIds, getSetWords } = useVocab()
  const percent = words.length === 0 ? 0 : Math.round((knownIds.size / words.length) * 100)
  const userSets = sets.filter((set) => !set.locked)

  const progress = userSets.map((set) => {
    const setWords = getSetWords(set.id)
    const known = setWords.filter((word) => knownIds.has(word.id)).length
    return { set, total: setWords.length, known }
  })
  const nextUp = progress.find((item) => item.known < item.total)

  const stats = [
    { label: '전체 단어', value: words.length },
    { label: '외운 단어', value: knownIds.size },
    { label: '중요 단어', value: starredIds.size },
    { label: '단어 세트', value: userSets.length },
    { label: '진행도', value: `${percent}%` },
  ]

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 py-10 sm:py-14">
      <PageHeading
        eyebrow="Dashboard"
        title="대시보드"
        description="오늘의 학습 현황을 한눈에 확인하고, 이어서 외울 세트를 골라 보세요."
        action={
          <Link
            href="/words?new=1"
            className="flex h-11 items-center justify-center gap-2 self-start rounded-full bg-foreground px-5 text-sm font-medium text-background transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <Plus className="size-4" aria-hidden="true" />새 단어 세트
          </Link>
        }
      />

      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-5">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="flex flex-col gap-1 bg-card px-6 py-5 last:col-span-2 sm:last:col-span-1"
          >
            <dt className="text-sm text-muted-foreground">{stat.label}</dt>
            <dd className="font-serif text-4xl font-semibold tabular-nums">{stat.value}</dd>
          </div>
        ))}
      </dl>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:items-start">
        <section aria-label="세트별 진행도" className="flex flex-col gap-5">
          <div className="flex items-baseline justify-between">
            <h2 className="font-serif text-lg font-semibold">세트별 진행도</h2>
            <Link
              href="/words"
              className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
            >
              내 단어장 보기
            </Link>
          </div>

          {progress.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border py-14 text-center text-sm text-muted-foreground">
              아직 만든 세트가 없어요.
            </p>
          ) : (
            <ul className="overflow-hidden rounded-2xl border border-border bg-card">
              {progress.map(({ set, total, known }) => {
                const setPercent = total === 0 ? 0 : Math.round((known / total) * 100)
                return (
                  <li
                    key={set.id}
                    className="flex flex-col gap-4 border-b border-border px-5 py-5 last:border-b-0 sm:flex-row sm:items-center"
                  >
                    <div className="flex min-w-0 flex-1 flex-col gap-2.5">
                      <div className="flex items-baseline justify-between gap-3">
                        <p className="truncate font-serif text-lg font-semibold">{set.name}</p>
                        <p className="shrink-0 text-sm text-muted-foreground tabular-nums">
                          {known} / {total}
                        </p>
                      </div>
                      <div
                        role="progressbar"
                        aria-valuenow={setPercent}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label={`${set.name} 진행도`}
                        className="h-1.5 overflow-hidden rounded-full bg-secondary"
                      >
                        <div
                          className="h-full rounded-full bg-primary transition-[width] duration-500 motion-reduce:transition-none"
                          style={{ width: `${setPercent}%` }}
                        />
                      </div>
                    </div>
                    <div className="flex shrink-0 gap-2">
                      <Link
                        href={`/study?set=${set.id}`}
                        className="flex h-9 items-center gap-1.5 rounded-full border border-border px-4 text-sm transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-ring"
                      >
                        <BookOpenCheck className="size-3.5" aria-hidden="true" />
                        암기
                      </Link>
                      <Link
                        href={`/game?set=${set.id}`}
                        className="flex h-9 items-center gap-1.5 rounded-full border border-border px-4 text-sm transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-ring"
                      >
                        <Gamepad2 className="size-3.5" aria-hidden="true" />
                        게임
                      </Link>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </section>

        <aside aria-label="추천" className="flex flex-col gap-4">
          <div className="flex flex-col gap-5 rounded-3xl bg-primary p-7 text-primary-foreground shadow-[0_24px_48px_-28px_oklch(0.4_0.12_38/0.6)]">
            <p className="text-xs font-medium uppercase tracking-[0.24em] text-primary-foreground/75">
              이어서 학습
            </p>
            {nextUp ? (
              <>
                <p className="font-serif text-3xl font-semibold text-balance">{nextUp.set.name}</p>
                <p className="text-primary-foreground/85">
                  아직 외우지 못한 단어가 {nextUp.total - nextUp.known}개 남았어요.
                </p>
                <Link
                  href={`/study?set=${nextUp.set.id}`}
                  className="flex h-11 items-center justify-between rounded-full bg-primary-foreground px-5 text-sm font-medium text-primary transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-foreground"
                >
                  암기 시작하기
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </>
            ) : (
              <p className="font-serif text-3xl font-semibold text-balance">
                모든 단어를 외웠어요. 게임으로 복습해 볼까요?
              </p>
            )}
          </div>

          <Link
            href={nextUp ? `/game?set=${nextUp.set.id}` : '/game'}
            className="flex items-center justify-between rounded-2xl border border-border bg-card px-6 py-5 transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-ring"
          >
            <span className="flex flex-col gap-1">
              <span className="font-serif text-lg font-semibold">뜻 맞추기 게임</span>
              <span className="text-sm text-muted-foreground">4지선다 퀴즈로 가볍게 복습</span>
            </span>
            <Gamepad2 className="size-5 text-primary" aria-hidden="true" />
          </Link>
        </aside>
      </div>
    </div>
  )
}
