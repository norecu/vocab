"use client";

import { useEffect, useRef, useState } from "react";
import type { Word } from "@/lib/words";
import { AdaptiveWordRow, type TransitionStyle } from "./adaptive-word-row";

const COMPACT_LAYOUT_BUFFER = 32;

type AdaptiveWordListProps = {
  words: Word[];
  width: number;
  height: number;
  transitionStyle: TransitionStyle;
};

export function AdaptiveWordList({ words, width, height, transitionStyle }: AdaptiveWordListProps) {
  const listRef = useRef<HTMLElement>(null);
  const [compactLayout, setCompactLayout] = useState(false);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;

    const updateCompactLayout = () => {
      const availableWidth = list.clientWidth;
      if (availableWidth <= 0) return;

      const wideWordColumns = list.querySelectorAll<HTMLElement>("[data-wide-word-column]");
      const wideWordColumnWidth = Math.max(96, (availableWidth - 16) / 3);
      const needsCompactLayout = Array.from(wideWordColumns).some((column) => {
        const naturalWidth = Math.max(
          ...Array.from(column.children, (child) => (child instanceof HTMLElement ? child.scrollWidth : 0)),
          0,
        );
        return naturalWidth + COMPACT_LAYOUT_BUFFER > wideWordColumnWidth;
      });

      setCompactLayout(needsCompactLayout);
    };

    const observer = new ResizeObserver(updateCompactLayout);
    observer.observe(list);
    const frame = requestAnimationFrame(updateCompactLayout);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [words]);

  return (
    <section
      ref={listRef}
      aria-label="단어 리스트 테스트"
      className="max-w-full overflow-auto border-y border-border text-left transition-[width] duration-300 ease-out motion-reduce:transition-none"
      style={{ width: `${width}px`, height: `${height}px` }}
    >
      <ul className="divide-y divide-border">
        {words.map((word) => (
          <AdaptiveWordRow key={word.id} word={word} compactLayout={compactLayout} transitionStyle={transitionStyle} />
        ))}
      </ul>
    </section>
  );
}
