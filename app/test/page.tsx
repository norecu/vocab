"use client";

import { useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { AdaptiveWordList } from "@/components/vocab/adaptive-word-list";
import type { TransitionStyle } from "@/components/vocab/adaptive-word-row";
import { useVocab } from "@/lib/vocab-store";

export default function TestPage() {
  const { sets, getSetWords } = useVocab();
  const [setId, setSetId] = useState(sets[0]?.id ?? "");
  const [width, setWidth] = useState(640);
  const [height, setHeight] = useState(560);
  const [compactLayout, setCompactLayout] = useState(false);
  const [transitionStyle, setTransitionStyle] = useState<TransitionStyle>("slide");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const selectedSet = sets.find((set) => set.id === setId) ?? sets[0];
  const words = selectedSet ? getSetWords(selectedSet.id) : [];

  return (
    <main className="mx-auto flex min-h-[calc(100dvh-4rem)] w-full flex-col items-center justify-center gap-6 px-4 py-8 text-center">
      <div className="flex items-center justify-center gap-3">
        <h1 className="text-lg font-medium">리스트 테스트</h1>
        <label className="flex items-center gap-2 text-sm">
          <span className="sr-only">단어 세트</span>
          <select value={selectedSet?.id ?? ""} onChange={(event) => setSetId(event.target.value)} className="max-w-48 rounded border border-input bg-background px-2 py-1">
            {sets.map((set) => (
              <option key={set.id} value={set.id}>
                {set.name}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          onClick={() => setSettingsOpen(true)}
          aria-label="리스트 크기 설정"
          title="리스트 크기 설정"
          className="flex items-center gap-2 rounded border border-border px-3 py-2 text-sm hover:bg-secondary focus-visible:outline-2 focus-visible:outline-ring"
        >
          <SlidersHorizontal className="size-4" aria-hidden="true" />
          설정
        </button>
      </div>

      <AdaptiveWordList words={words} width={width} height={height} transitionStyle={transitionStyle} />

      <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
        <DialogContent className="sm:fixed sm:bottom-6 sm:right-6 sm:left-auto sm:top-auto sm:max-w-sm" backdropClassName="bg-transparent !backdrop-blur-none">
          <div className="flex flex-col gap-6 p-6">
            <DialogTitle>리스트 크기</DialogTitle>
            <label className="flex flex-col gap-2 text-sm">
              <span className="flex justify-between">
                <span>가로</span>
                <output className="tabular-nums text-muted-foreground">{width}px</output>
              </span>
              <input type="range" min="280" max="1200" step="20" value={width} onChange={(event) => setWidth(Number(event.target.value))} />
            </label>
            <label className="flex flex-col gap-2 text-sm">
              <span className="flex justify-between">
                <span>세로</span>
                <output className="tabular-nums text-muted-foreground">{height}px</output>
              </span>
              <input type="range" min="240" max="900" step="20" value={height} onChange={(event) => setHeight(Number(event.target.value))} />
            </label>
            <label className="flex flex-col gap-2 text-sm">
              <span>요소 전환</span>
              <select value={transitionStyle} onChange={(event) => setTransitionStyle(event.target.value as TransitionStyle)} className="rounded border border-input bg-background px-2 py-1.5">
                <option value="slide">슬라이드 + 페이드</option>
                <option value="fade">페이드</option>
                <option value="none">없음</option>
              </select>
            </label>
          </div>
        </DialogContent>
      </Dialog>
    </main>
  );
}
