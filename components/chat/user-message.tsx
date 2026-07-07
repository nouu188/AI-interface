"use client";

import { useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { RotateCw, Pencil, Copy, Check } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  TooltipProvider,
} from "@/components/ui/tooltip";

function ActionButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label={label}
          onClick={onClick}
          className="text-ink-muted hover:bg-surface-card hover:text-ink grid size-8 place-items-center rounded-md transition-colors"
        >
          {children}
        </button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

export function UserMessage({
  text,
  onResubmit,
  busy,
}: {
  text: string;
  /** Re-run the conversation from this message with `next` text (edit or retry). */
  onResubmit?: (next: string) => void;
  busy?: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(text);
  const [copied, setCopied] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Timestamp is captured once when the message first mounts (≈ send time).
  const [time] = useState(() =>
    new Date().toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    }),
  );

  // Grow the edit textarea to fit its content.
  useLayoutEffect(() => {
    if (!editing) return;
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
    el.focus();
    el.setSelectionRange(el.value.length, el.value.length);
  }, [editing]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard can be blocked — ignore.
    }
  }

  function saveEdit() {
    const next = draft.trim();
    if (!next || busy) return;
    setEditing(false);
    if (next !== text) onResubmit?.(next);
  }

  function cancelEdit() {
    setDraft(text);
    setEditing(false);
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      saveEdit();
    }
    if (e.key === "Escape") cancelEdit();
  }

  if (editing) {
    return (
      <div className="flex justify-end">
        <div className="w-full max-w-[85%]">
          <div className="border-hairline bg-surface-card focus-within:border-ink-muted-soft rounded-2xl border p-2">
            <textarea
              ref={textareaRef}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={handleKeyDown}
              rows={1}
              aria-label="Edit message"
              className="text-body-strong max-h-60 w-full resize-none bg-transparent px-2 py-1 leading-relaxed outline-none"
            />
          </div>
          <div className="mt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={cancelEdit}
              className="text-ink hover:bg-surface-card rounded-md px-3 py-1.5 text-sm font-medium transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={saveEdit}
              disabled={!draft.trim() || busy}
              className="bg-coral text-on-primary hover:bg-coral-active rounded-md px-3 py-1.5 text-sm font-medium transition-colors disabled:opacity-50"
            >
              Send
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <TooltipProvider>
      <div className="group flex flex-col items-end">
        <div className="border-hairline bg-surface-card text-body-strong max-w-[85%] rounded-lg border px-4 py-3 whitespace-pre-wrap">
          {text}
        </div>

        {/* Timestamp + actions — revealed on hover, right-aligned. */}
        <div className="mt-1 flex items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
          <span className="text-ink-muted-soft mr-1 text-xs">{time}</span>
          {onResubmit && (
            <ActionButton label="Retry" onClick={() => onResubmit(text)}>
              <RotateCw className="size-4" strokeWidth={1.75} />
            </ActionButton>
          )}
          {onResubmit && (
            <ActionButton label="Edit" onClick={() => setEditing(true)}>
              <Pencil className="size-4" strokeWidth={1.75} />
            </ActionButton>
          )}
          <ActionButton label={copied ? "Copied" : "Copy"} onClick={copy}>
            {copied ? (
              <Check className="size-4" strokeWidth={1.75} />
            ) : (
              <Copy className="size-4" strokeWidth={1.75} />
            )}
          </ActionButton>
        </div>
      </div>
    </TooltipProvider>
  );
}
