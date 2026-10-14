import { cn } from '@/lib/utils'
import { posAbbr, type Word } from '@/lib/words'

/*
 * Every breakpoint below is a container query, so the entry adapts to the
 * width it is given (list column, flashcard, modal), not to the viewport.
 *   < 24rem  pronunciation hidden
 *   < 28rem  part of speech shortened to an English abbreviation
 *   < 32rem  meanings collapse into a single line
 */

export function PosLabel({ pos }: { pos: string }) {
  return (
    <>
      <span className="hidden @md:inline">{pos}</span>
      <abbr title={pos} className="no-underline @md:hidden">
        {posAbbr(pos)}
      </abbr>
    </>
  )
}

export function PosSummary({ word }: { word: Word }) {
  const unique = [...new Set(word.senses.map((sense) => sense.pos))]
  return (
    <>
      {unique.map((pos, index) => (
        <span key={pos}>
          {index > 0 && <span aria-hidden="true"> · </span>}
          <PosLabel pos={pos} />
        </span>
      ))}
    </>
  )
}

type WordEntryProps = {
  word: Word
  size?: 'sm' | 'lg'
  align?: 'left' | 'center'
  showWord?: boolean
  className?: string
  meaningClassName?: string
}

export function WordEntry({
  word,
  size = 'sm',
  align = 'left',
  showWord = true,
  className,
  meaningClassName,
}: WordEntryProps) {
  const large = size === 'lg'
  const centered = align === 'center'

  return (
    <div className={cn('@container flex min-w-0 flex-col', large ? 'gap-4' : 'gap-1', className)}>
      {showWord && (
        <p className="flex items-baseline gap-3">
          <span
            className={cn(
              'font-serif font-semibold tracking-tight text-foreground',
              large ? 'text-4xl' : 'text-lg',
            )}
          >
            {word.word}
          </span>
          {word.ipa && (
            <span
              className={cn(
                'hidden font-normal text-muted-foreground @sm:inline',
                large ? 'text-base' : 'text-xs',
              )}
            >
              {word.ipa}
            </span>
          )}
        </p>
      )}

      <ul className={cn('flex flex-col', large ? 'gap-3' : 'gap-1', centered && 'items-center')}>
        {word.senses.map((sense, index) => (
          <li
            key={`${sense.pos}-${index}`}
            className={cn(
              'flex min-w-0 max-w-full items-baseline gap-2.5',
              centered && 'justify-center text-center',
            )}
          >
            <span className="shrink-0 rounded-md bg-current/10 px-1.5 py-0.5 text-xs font-medium">
              <PosLabel pos={sense.pos} />
            </span>

            <span
              className={cn(
                'hidden min-w-0 flex-col gap-0.5 @lg:flex',
                centered && 'items-center',
                large ? 'text-lg' : 'text-sm',
                meaningClassName,
              )}
            >
              {sense.meanings.map((meaning, meaningIndex) => (
                <span key={meaning}>
                  {sense.meanings.length > 1 && (
                    <span className="mr-1.5 tabular-nums opacity-60">{meaningIndex + 1}.</span>
                  )}
                  {meaning}
                </span>
              ))}
            </span>

            <span
              className={cn(
                'min-w-0 @lg:hidden',
                centered ? 'text-balance' : 'truncate',
                large ? 'text-lg' : 'text-sm',
                meaningClassName,
              )}
            >
              {sense.meanings.join(', ')}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
