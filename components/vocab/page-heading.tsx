import type { ReactNode } from 'react'

type PageHeadingProps = {
  eyebrow: string
  title: string
  description: string
  action?: ReactNode
}

export function PageHeading({ eyebrow, title, description, action }: PageHeadingProps) {
  return (
    <div className="flex flex-col gap-6 border-b border-border pb-8 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex flex-col gap-3">
        <p className="text-xs font-medium uppercase tracking-[0.24em] text-primary">{eyebrow}</p>
        <h1 className="font-serif text-4xl font-bold tracking-tight text-balance sm:text-5xl">
          {title}
        </h1>
        <p className="max-w-lg text-pretty leading-relaxed text-muted-foreground">{description}</p>
      </div>
      {action}
    </div>
  )
}
