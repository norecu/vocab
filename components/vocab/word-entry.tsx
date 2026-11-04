import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { posAbbr, type Word } from "@/lib/words";

export const MEANING_REVEAL_DURATION = 300;
export const MEANING_REVEAL_STAGGER = 80;

/*
 * The breakpoints below use the viewport so the entry keeps one responsive
 * layout while its parent resizes (list column, flashcard, modal).
 *   < 40rem  pronunciation hidden
 *   < 48rem  part of speech shortened to an English abbreviation
 *   < 64rem  meanings collapse into a single line
 */

export function PosLabel({ pos }: { pos: string }) {
  return (
    <>
      <span className="hidden md:inline">{pos}</span>
      <abbr title={pos} className="no-underline md:hidden">
        {posAbbr(pos)}
      </abbr>
    </>
  );
}

export function PosSummary({ word }: { word: Word }) {
  const unique = [...new Set(word.senses.map((sense) => sense.pos))];
  return (
    <>
      {unique.map((pos, index) => (
        <span key={pos}>
          {index > 0 && <span aria-hidden="true"> · </span>}
          <PosLabel pos={pos} />
        </span>
      ))}
    </>
  );
}

type WordEntryProps = {
  word: Word;
  size?: "sm" | "lg";
  align?: "left" | "center";
  showWord?: boolean;
  showMeanings?: boolean;
  pronunciationBelow?: boolean;
  compactPos?: boolean;
  showMeaningNumbers?: boolean;
  meaningNumberSuffix?: "" | ".";
  className?: string;
  wordClassName?: string;
  wordBackgroundClassName?: string;
  posClassName?: string;
  meaningClassName?: string;
  animatePronunciation?: boolean;
  pronunciationDelay?: number;
  animateMeanings?: boolean;
};

export function WordEntry({
  word,
  size = "sm",
  align = "left",
  showWord = true,
  showMeanings = true,
  pronunciationBelow = false,
  compactPos = false,
  showMeaningNumbers = true,
  meaningNumberSuffix = ".",
  className,
  wordClassName,
  wordBackgroundClassName,
  posClassName,
  meaningClassName,
  animatePronunciation = true,
  pronunciationDelay = 0,
  animateMeanings = false,
}: WordEntryProps) {
  const large = size === "lg";
  const centered = align === "center";
  const [meaningsRevealing, setMeaningsRevealing] = useState(animateMeanings);
  const [pronunciationReady, setPronunciationReady] = useState(!animatePronunciation);

  useEffect(() => {
    if (!animateMeanings) return;

    const frame = requestAnimationFrame(() => setMeaningsRevealing(false));
    return () => cancelAnimationFrame(frame);
  }, [animateMeanings]);

  useEffect(() => {
    if (!animatePronunciation) {
      setPronunciationReady(true);
      return;
    }

    const frame = requestAnimationFrame(() => setPronunciationReady(true));
    return () => cancelAnimationFrame(frame);
  }, [animatePronunciation]);

  const pronunciationCollapsed = !animatePronunciation || pronunciationReady;

  return (
    <div className={cn("flex min-w-0 flex-col", large ? "gap-4" : "gap-1", className)}>
      {showWord && (
        <p className={cn("relative flex min-w-0 gap-3", pronunciationBelow ? "flex-col items-start gap-0.5" : "items-baseline", wordClassName)}>
          <span className={cn("relative z-10 shrink-0 font-serif font-semibold tracking-tight text-foreground", wordBackgroundClassName, large ? "text-4xl" : "text-lg")}>{word.word}</span>
          {word.ipa && (
            <span
              className={cn(
                "relative z-0 inline-block max-w-full shrink-0 overflow-hidden align-baseline",
                pronunciationCollapsed && "max-sm:max-w-0",
                animatePronunciation && "transition-[max-width] duration-300 ease-out motion-reduce:transition-none",
              )}
              style={animatePronunciation ? { transitionDelay: `${pronunciationDelay}ms` } : undefined}
            >
              <span
                className={cn(
                  "block whitespace-nowrap font-normal text-muted-foreground",
                  pronunciationCollapsed ? "max-sm:-translate-x-full" : "max-sm:translate-x-0",
                  animatePronunciation && "transition-transform duration-300 ease-out motion-reduce:transition-none",
                  large ? "text-base" : "text-xs",
                )}
                style={animatePronunciation ? { transitionDelay: `${pronunciationDelay}ms` } : undefined}
              >
                {word.ipa}
              </span>
            </span>
          )}
        </p>
      )}

      {showMeanings && <ul className={cn("flex flex-col", large ? "gap-3" : "gap-1", centered && "items-center")}>
        {word.senses.map((sense, index) => (
          <li key={`${sense.pos}-${index}`} className={cn("flex min-w-0 max-w-full items-baseline gap-2.5", centered && "justify-center text-center")}>
            <span
              className={cn(
                "mt-0 shrink-0",
                !compactPos && "rounded-md bg-current/10 px-1.5 py-0.5 text-xs font-medium",
                compactPos && "text-sm font-semibold text-orange-700 dark:text-orange-500",
                posClassName,
              )}
            >
              {compactPos ? (
                <abbr title={sense.pos} className="no-underline">
                  {posAbbr(sense.pos)}
                </abbr>
              ) : (
                <PosLabel pos={sense.pos} />
              )}
            </span>

            <span
              className={cn(compactPos ? "flex min-w-0 flex-col gap-0.5" : "hidden min-w-0 flex-col gap-0.5 lg:flex", centered && "items-center", large ? "text-lg" : "text-sm", meaningClassName)}
            >
              {sense.meanings.map((meaning, meaningIndex) => (
                <span
                  key={meaning}
                  className={cn(
                    "relative block",
                    animateMeanings && "transition-[opacity,transform] duration-300 ease-out motion-reduce:transition-none",
                    animateMeanings && meaningsRevealing && "translate-y-1 opacity-0",
                  )}
                  style={animateMeanings ? { zIndex: sense.meanings.length - meaningIndex, transitionDelay: `${meaningIndex * MEANING_REVEAL_STAGGER}ms` } : undefined}
                >
                  {showMeaningNumbers && sense.meanings.length > 1 && (
                    <span className="mr-1.5 tabular-nums opacity-60">
                      {meaningIndex + 1}
                      {meaningNumberSuffix}
                    </span>
                  )}
                  {meaning}
                </span>
              ))}
            </span>

            {!compactPos && <span className={cn("min-w-0 lg:hidden", centered ? "text-balance" : "truncate", large ? "text-lg" : "text-sm", meaningClassName)}>{sense.meanings.join(", ")}</span>}
          </li>
        ))}
      </ul>}
    </div>
  );
}
