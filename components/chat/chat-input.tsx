"use client";

import { useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import type { ChatStatus } from "ai";
import {
  ArrowUp,
  Square,
  Plus,
  ChevronDown,
  Check,
  Mic,
  AudioLines,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

const MAX_TEXTAREA_PX = 200;

// Selectable models + reasoning efforts (simulated picker in the composer).
const MODELS = [
  { name: "Gemini", desc: "Google · fast & multimodal" },
  { name: "GPT-5.4", desc: "OpenAI · most capable" },
];
const EFFORTS = ["Low", "Medium", "High"] as const;

export function ChatInput({
  value,
  onValueChange,
  onSubmit,
  status,
  onStop,
  placeholder = "Write a message…",
  size = "default",
}: {
  value: string;
  onValueChange: (v: string) => void;
  onSubmit: (text: string) => void;
  status: ChatStatus;
  onStop: () => void;
  placeholder?: string;
  size?: "default" | "hero";
}) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Simulated model + reasoning-effort selection (defaults to the live backend).
  const [model, setModel] = useState("Gemini");
  const [effort, setEffort] = useState<(typeof EFFORTS)[number]>("High");
  const [modelOpen, setModelOpen] = useState(false);

  const isBusy = status === "submitted" || status === "streaming";
  const hasText = value.trim().length > 0;
  const canSend = hasText && !isBusy;
  const isHero = size === "hero";

  // Auto-resize: grow with content up to a cap, then scroll internally.
  useLayoutEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, MAX_TEXTAREA_PX)}px`;
  }, [value]);

  function submit() {
    const text = value.trim();
    if (!text || isBusy) return;
    onSubmit(text);
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    // Enter sends; Shift+Enter inserts a newline.
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      className="w-full"
    >
      <div
        className={cn(
          "border-hairline bg-surface-card focus-within:border-ink-muted-soft flex flex-col rounded-2xl border transition-colors",
          isHero ? "gap-4 p-3.5" : "gap-2 p-2.5",
        )}
      >
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onValueChange(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={1}
          placeholder={placeholder}
          aria-label="Message"
          className={cn(
            "text-body text-[15px] placeholder:text-ink-muted-soft max-h-50 w-full resize-none bg-transparent px-1.5 pt-1 leading-relaxed outline-none",
            isHero && "min-h-14",
          )}
        />

        {/* Controls row */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            aria-label="Add attachment"
            className="text-ink-muted hover:bg-surface-cream-strong hover:text-ink grid size-8 shrink-0 place-items-center rounded-lg transition-colors"
          >
            <Plus className="size-5" strokeWidth={1.75} />
          </button>

          <div className="flex items-center gap-1">
            {/* Model + reasoning-effort picker */}
            <Popover open={modelOpen} onOpenChange={setModelOpen}>
              <PopoverTrigger asChild>
                <button
                  type="button"
                  aria-label="Choose model"
                  className="text-ink-muted hover:bg-surface-cream-strong hover:text-ink data-[state=open]:bg-surface-cream-strong flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm transition-colors"
                >
                  <span className="text-ink font-medium">{model}</span>
                  <span className="text-ink-muted-soft">{effort}</span>
                  <ChevronDown className="size-4" />
                </button>
              </PopoverTrigger>
              <PopoverContent
                side="top"
                align="end"
                sideOffset={8}
                className="w-64 p-1.5"
              >
                <p className="text-ink-muted-soft px-2 py-1 text-xs font-medium">
                  Model
                </p>
                {MODELS.map((m) => (
                  <button
                    key={m.name}
                    type="button"
                    onClick={() => {
                      setModel(m.name);
                      setModelOpen(false);
                    }}
                    className="hover:bg-surface-cream-strong flex w-full items-start gap-2 rounded-lg px-2 py-2 text-left transition-colors"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="text-ink block text-sm font-medium">
                        {m.name}
                      </span>
                      <span className="text-ink-muted-soft block text-xs">
                        {m.desc}
                      </span>
                    </span>
                    {model === m.name && (
                      <Check className="text-ink mt-0.5 size-4 shrink-0" />
                    )}
                  </button>
                ))}

                <div className="bg-hairline-soft mx-2 my-1.5 h-px" />

                <p className="text-ink-muted-soft px-2 py-1 text-xs font-medium">
                  Reasoning effort
                </p>
                {EFFORTS.map((e) => (
                  <button
                    key={e}
                    type="button"
                    onClick={() => {
                      setEffort(e);
                      setModelOpen(false);
                    }}
                    className="text-ink hover:bg-surface-cream-strong flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left text-sm transition-colors"
                  >
                    {e}
                    {effort === e && <Check className="size-4 shrink-0" />}
                  </button>
                ))}
              </PopoverContent>
            </Popover>

            {isBusy ? (
              <button
                type="button"
                onClick={onStop}
                aria-label="Stop generating"
                className="bg-ink text-canvas grid size-8 shrink-0 place-items-center rounded-full transition-opacity hover:opacity-90"
              >
                <Square className="size-3.5 fill-current" />
              </button>
            ) : hasText ? (
              <button
                type="submit"
                disabled={!canSend}
                aria-label="Send message"
                className={cn(
                  "grid size-8 shrink-0 place-items-center rounded-full transition-colors",
                  "bg-coral text-on-primary hover:bg-coral-active",
                )}
              >
                <ArrowUp className="size-4.5" strokeWidth={2} />
              </button>
            ) : (
              <>
                <button
                  type="button"
                  aria-label="Dictate"
                  className="text-ink-muted hover:bg-surface-cream-strong hover:text-ink grid size-8 shrink-0 place-items-center rounded-lg transition-colors"
                >
                  <Mic className="size-4.5" strokeWidth={1.75} />
                </button>
                <button
                  type="button"
                  aria-label="Voice mode"
                  className="bg-ink text-canvas grid size-8 shrink-0 place-items-center rounded-full transition-opacity hover:opacity-90"
                >
                  <AudioLines className="size-4.5" strokeWidth={1.75} />
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {!isHero && (
        <p className="text-ink-muted-soft mt-2 text-center text-xs">
          Claude is AI and can make mistakes. Please double-check cited sources.
        </p>
      )}
    </form>
  );
}
