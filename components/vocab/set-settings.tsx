"use client";

import { useMemo, useState } from "react";
import { Search, Settings2, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useVocab, type WordSet } from "@/lib/vocab-store";
import { meaningText, type Word } from "@/lib/words";
import { WordModal } from "./word-modal";
import { WordEntry } from "./word-entry";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

const fieldClass =
  "h-11 w-full rounded-xl border border-input bg-background px-4 text-sm placeholder:text-muted-foreground focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-ring/30";

type SetSettingsProps = {
  set: WordSet;
  onDelete: (id: string) => void;
};

export function SetSettings({ set, onDelete }: SetSettingsProps) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        aria-label="세트 설정"
        title="세트 설정"
        className="flex size-10 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
      >
        <Settings2 className="size-[18px]" aria-hidden="true" />
      </DialogTrigger>
      <DialogContent>
        {open && (
          <SettingsForm
            set={set}
            onClose={() => setOpen(false)}
            onDelete={(id) => {
              setOpen(false);
              onDelete(id);
            }}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

type SettingsFormProps = SetSettingsProps & { onClose: () => void };

function SettingsForm({ set, onClose, onDelete }: SettingsFormProps) {
  const { words, updateSet, knownIds, toggleKnown } = useVocab();
  const [name, setName] = useState(set.name);
  const [description, setDescription] = useState(set.description);
  const [selected, setSelected] = useState<Set<number>>(() => new Set(set.wordIds));
  const [query, setQuery] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [selectedWord, setSelectedWord] = useState<Word>();

  const filtered = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    if (keyword === "") return words;
    return words.filter((word) => word.word.toLowerCase().includes(keyword) || meaningText(word).includes(keyword));
  }, [words, query]);

  const canSave = name.trim() !== "" && selected.size > 0;

  const toggleWord = (id: number) => {
    setSelected((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const save = () => {
    if (!canSave) return;
    const ordered = [...set.wordIds.filter((id) => selected.has(id)), ...words.map((word) => word.id).filter((id) => selected.has(id) && !set.wordIds.includes(id))];
    updateSet(set.id, { name, description, wordIds: ordered });
    onClose();
  };

  return (
    <>
      <div className="flex flex-col gap-1.5 px-6 pb-4 pt-6 pr-16">
        <DialogTitle>세트 설정</DialogTitle>
        <DialogDescription>이름과 설명, 포함할 단어를 바꿀 수 있어요.</DialogDescription>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-6 pb-2">
        <label className="flex flex-col gap-2">
          <span className="text-sm font-medium">세트 이름</span>
          <input type="text" value={name} onChange={(event) => setName(event.target.value)} maxLength={30} className={fieldClass} />
        </label>
        <label className="flex flex-col gap-2">
          <span className="text-sm font-medium">
            설명 <span className="font-normal text-muted-foreground">(선택)</span>
          </span>
          <input type="text" value={description} onChange={(event) => setDescription(event.target.value)} maxLength={60} className={fieldClass} />
        </label>

        <div className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between">
            <h3 className="text-sm font-medium">포함할 단어</h3>
            <p className="text-sm text-muted-foreground tabular-nums">{selected.size}개 선택</p>
          </div>
          <label className="relative block">
            <span className="sr-only">단어 검색</span>
            <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="단어 또는 뜻 검색" className={cn(fieldClass, "rounded-full pl-11")} />
          </label>
          <ul className="max-h-56 overflow-y-auto rounded-2xl border border-border bg-background">
            {filtered.length === 0 ? (
              <li className="py-8 text-center text-sm text-muted-foreground">조건에 맞는 단어가 없어요.</li>
            ) : (
              filtered.map((word) => (
                <li key={word.id} className="border-b border-border last:border-b-0">
                  <div className="flex items-center gap-4 px-4 py-2.5 transition-colors hover:bg-muted has-[:checked]:bg-secondary">
                    <input type="checkbox" checked={selected.has(word.id)} onChange={() => toggleWord(word.id)} aria-label={`${word.word} 세트에 포함`} className="size-4 shrink-0 accent-primary" />
                    <button
                      type="button"
                      onClick={() => setSelectedWord(word)}
                      className="flex min-w-0 flex-1 flex-col text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >
                      <WordEntry word={word} compactPos className="text-muted-foreground" wordClassName="text-foreground" />
                    </button>
                  </div>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-6 py-4">
        {confirming ? (
          <div className="flex items-center gap-2 text-sm">
            <span className="text-muted-foreground">정말 삭제할까요?</span>
            <button
              type="button"
              onClick={() => onDelete(set.id)}
              className="h-9 rounded-full bg-destructive px-4 font-medium text-white transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              삭제
            </button>
            <button type="button" onClick={() => setConfirming(false)} className="h-9 rounded-full border border-border px-4 hover:bg-secondary focus-visible:outline-2 focus-visible:outline-ring">
              취소
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className="flex h-9 items-center gap-1.5 rounded-full px-3 text-sm text-muted-foreground transition-colors hover:text-destructive focus-visible:outline-2 focus-visible:outline-ring"
          >
            <Trash2 className="size-4" aria-hidden="true" />
            세트 삭제
          </button>
        )}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onClose}
            className="h-10 rounded-full border border-border px-5 text-sm transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-ring"
          >
            취소
          </button>
          <button
            type="button"
            onClick={save}
            disabled={!canSave}
            className="h-10 rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-40"
          >
            저장
          </button>
        </div>
      </div>

      {selectedWord && (
        <WordModal
          word={selectedWord}
          open
          onOpenChange={(open) => {
            if (!open) setSelectedWord(undefined);
          }}
          known={knownIds.has(selectedWord.id)}
          onToggleKnown={() => toggleKnown(selectedWord.id)}
        />
      )}
    </>
  );
}
