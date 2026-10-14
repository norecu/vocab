type VocabHeaderProps = {
  known: number
  total: number
}

export function VocabHeader({ known, total }: VocabHeaderProps) {
  const percent = total === 0 ? 0 : Math.round((known / total) * 100)

  return (
    <header className="flex flex-col gap-8 border-b border-border pb-10 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex flex-col gap-3">
        <p className="text-xs font-medium uppercase tracking-[0.24em] text-primary">
          Vocabulary Notebook
        </p>
        <h1 className="font-serif text-5xl font-bold tracking-tight text-balance sm:text-6xl">
          단어장
        </h1>
        <p className="max-w-md text-pretty leading-relaxed text-muted-foreground">
          하루에 몇 장씩, 차분하게 넘겨 보세요. 카드를 눌러 뜻을 확인하고 외운 단어를 표시할 수 있어요.
        </p>
      </div>

      <div className="flex w-full flex-col gap-2 sm:w-64">
        <div className="flex items-baseline justify-between">
          <span className="text-sm text-muted-foreground">학습 진행도</span>
          <span className="font-serif text-2xl font-semibold tabular-nums">
            {known}
            <span className="text-base font-normal text-muted-foreground"> / {total}</span>
          </span>
        </div>
        <div
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="학습 진행도"
          className="h-1.5 overflow-hidden rounded-full bg-secondary"
        >
          <div
            className="h-full rounded-full bg-primary transition-[width] duration-500 motion-reduce:transition-none"
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>
    </header>
  )
}
