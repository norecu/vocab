"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Word } from "@/lib/words";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { WordEntry } from "./word-entry";

type WordModalProps = {
  word: Word;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  known: boolean;
  onToggleKnown: () => void;
};

export function WordModal({ word, open, onOpenChange, known, onToggleKnown }: WordModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl bg-[lab(86.1333_1.23259_7.59516)]">
        <div className="flex flex-col gap-6 overflow-y-auto p-6 sm:p-8">
          <DialogTitle className="sr-only">{word.word}</DialogTitle>

          <WordEntry
            word={word}
            size="lg"
            wordClassName="pr-10"
            wordBackgroundClassName="bg-[lab(86.1333_1.23259_7.59516)]"
            posClassName="py-0 leading-none"
            className="text-muted-foreground"
            meaningClassName="text-foreground"
          />

          {word.example && (
            <div className="flex flex-col gap-1.5 border-t border-border pt-5">
              <p className="text-base italic text-pretty">{word.example}</p>
              <p className="text-sm text-pretty text-muted-foreground">{word.translation}</p>
            </div>
          )}

          <button
            type="button"
            onClick={onToggleKnown}
            aria-pressed={known}
            className={cn(
              "flex h-11 items-center justify-center gap-2 rounded-full border text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-ring",
              known ? "border-transparent bg-accent text-accent-foreground" : "border-border bg-card text-foreground hover:bg-secondary",
            )}
          >
            <Check className="size-4" aria-hidden="true" />
            {known ? "외웠어요" : "외웠다고 표시"}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
