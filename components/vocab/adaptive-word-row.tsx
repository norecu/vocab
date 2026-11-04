"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { MEANING_REVEAL_DURATION, MEANING_REVEAL_STAGGER, WordEntry } from "./word-entry";
import type { Word } from "@/lib/words";

export type TransitionStyle = "fade" | "slide" | "none";

type AdaptiveWordRowProps = {
  word: Word;
  compactLayout: boolean;
  transitionStyle: TransitionStyle;
};

export function AdaptiveWordRow({ word, compactLayout, transitionStyle }: AdaptiveWordRowProps) {
  const wideRef = useRef<HTMLDivElement>(null);
  const compactRef = useRef<HTMLDivElement>(null);
  const [rowHeight, setRowHeight] = useState<number>();
  const wideHidden = transitionStyle === "none" ? "invisible" : "opacity-0";
  const compactHidden = transitionStyle === "none" ? "invisible" : "opacity-0";
  const transitionClass = transitionStyle === "none" ? "" : "transition-opacity duration-300 ease-out motion-reduce:transition-none";
  const meaningCount = Math.max(...word.senses.map((sense) => sense.meanings.length), 1);
  const layoutTransitionDuration = MEANING_REVEAL_DURATION + (meaningCount - 1) * MEANING_REVEAL_STAGGER;

  useLayoutEffect(() => {
    const updateHeight = () => {
      const activeElement = compactLayout ? compactRef.current : wideRef.current;
      if (activeElement) setRowHeight(activeElement.scrollHeight);
    };

    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    if (wideRef.current) observer.observe(wideRef.current);
    if (compactRef.current) observer.observe(compactRef.current);
    return () => observer.disconnect();
  }, [compactLayout]);

  return (
    <li className="px-4 py-3">
      <div
        className={`relative min-w-0 overflow-hidden ${transitionStyle === "none" ? "" : "transition-[height] duration-300 ease-out motion-reduce:transition-none"}`}
        style={{
          height: rowHeight === undefined ? "auto" : `${rowHeight}px`,
          transitionDuration: transitionStyle === "none" ? undefined : `${layoutTransitionDuration}ms`,
        }}
      >
        <div
          ref={wideRef}
          aria-hidden={compactLayout}
          className={`absolute inset-x-0 top-0 min-w-0 ${transitionClass} ${compactLayout ? `pointer-events-none ${wideHidden}` : "translate-x-0 opacity-100"}`}
          style={{ opacity: compactLayout ? 0 : 1 }}
        >
          <div className="grid grid-cols-[minmax(6rem,1fr)_minmax(0,2fr)] items-start gap-4">
            <div data-wide-word-column className="flex min-w-0 flex-col items-start gap-0.5 whitespace-nowrap">
              <span data-wide-word className="font-serif text-lg font-semibold">
                {word.word}
              </span>
              {word.ipa && <span className="text-xs text-muted-foreground">{word.ipa}</span>}
            </div>
            <ul className="flex min-w-0 flex-col gap-2 text-left text-muted-foreground">
              {word.senses.map((sense, index) => (
                <li key={`${sense.pos}-${index}`} className="flex min-w-0 items-start gap-2">
                  <span className="mt-0 flex shrink-0 items-center justify-center rounded-full bg-current/10 px-1.5 py-0.5 text-xs font-medium" style={{ width: "4em" }}>
                    {sense.pos}
                  </span>
                  <span className="flex min-w-0 flex-col">
                    {sense.meanings.map((meaning, meaningIndex) => (
                      <span key={meaning} className="flex items-start">
                        {sense.meanings.length > 1 && (
                          <span className="mr-1.5 flex w-5 shrink-0 items-center justify-center self-stretch text-xs text-muted-foreground tabular-nums">{meaningIndex + 1}</span>
                        )}
                        <span>{meaning}</span>
                      </span>
                    ))}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div
          ref={compactRef}
          aria-hidden={!compactLayout}
          className={`absolute inset-x-0 top-0 min-w-0 ${transitionClass} ${compactLayout ? "translate-x-0 opacity-100" : `pointer-events-none ${compactHidden}`}`}
          style={{ opacity: compactLayout ? 1 : 0 }}
        >
          <WordEntry
            key={`${word.id}-${compactLayout ? "compact" : "wide"}`}
            word={word}
            compactPos
            meaningNumberSuffix=""
            animatePronunciation={transitionStyle === "slide"}
            pronunciationDelay={transitionStyle === "slide" ? layoutTransitionDuration : 0}
            animateMeanings={transitionStyle !== "none"}
            className="text-muted-foreground"
          />
        </div>
      </div>
    </li>
  );
}
