"use client";

import { useEffect, useRef, useState } from "react";
import { Check, MoreVertical, Pencil, Trash2, X } from "lucide-react";
import { cn } from "@/lib/utils";

export function SessionItem({
  title,
  active,
  onSelect,
  onRename,
  onDelete,
}: {
  title: string;
  active: boolean;
  onSelect: () => void;
  onRename: (title: string) => void;
  onDelete: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [draft, setDraft] = useState(title);
  const inputRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (editing) inputRef.current?.select();
  }, [editing]);

  // Close the actions menu on any outside click.
  useEffect(() => {
    if (!menuOpen) return;
    function onDocClick(e: MouseEvent) {
      if (!menuRef.current?.contains(e.target as Node)) setMenuOpen(false);
    }
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [menuOpen]);

  function commit() {
    const next = draft.trim();
    if (next && next !== title) onRename(next);
    else setDraft(title);
    setEditing(false);
  }

  if (editing) {
    return (
      <div className="bg-surface-card flex items-center gap-1 rounded-lg px-2.5 py-1.5">
        <input
          ref={inputRef}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") commit();
            if (e.key === "Escape") {
              setDraft(title);
              setEditing(false);
            }
          }}
          className="text-ink min-w-0 flex-1 bg-transparent text-sm outline-none"
        />
        <button
          type="button"
          onClick={commit}
          aria-label="Save"
          className="text-ink-muted hover:text-ink"
        >
          <Check className="size-3.5" />
        </button>
        <button
          type="button"
          onClick={() => {
            setDraft(title);
            setEditing(false);
          }}
          aria-label="Cancel"
          className="text-ink-muted hover:text-ink"
        >
          <X className="size-3.5" />
        </button>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "group relative flex items-center rounded-lg pr-1 transition-colors",
        active ? "bg-surface-cream-strong" : "hover:bg-surface-card",
      )}
    >
      <button
        type="button"
        onClick={onSelect}
        className={cn(
          "min-w-0 flex-1 truncate px-2.5 py-2 text-left text-sm",
          active ? "text-ink" : "text-body",
        )}
      >
        {title}
      </button>

      <button
        type="button"
        onClick={() => setMenuOpen((v) => !v)}
        aria-label="Chat options"
        className={cn(
          "text-ink-muted hover:bg-surface-cream-strong hover:text-ink grid size-6 shrink-0 place-items-center rounded transition-opacity",
          "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100",
          (active || menuOpen) && "opacity-100",
        )}
      >
        <MoreVertical className="size-4" />
      </button>

      {menuOpen && (
        <div
          ref={menuRef}
          className="border-hairline bg-surface-card absolute top-full right-1 z-10 mt-1 w-36 overflow-hidden rounded-lg border py-1 shadow-lg shadow-black/30"
          role="menu"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setDraft(title);
              setEditing(true);
              setMenuOpen(false);
            }}
            className="text-body hover:bg-surface-cream-strong hover:text-ink flex w-full items-center gap-2 px-3 py-1.5 text-left text-sm"
          >
            <Pencil className="size-3.5" />
            Rename
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onDelete();
              setMenuOpen(false);
            }}
            className="text-error hover:bg-surface-cream-strong flex w-full items-center gap-2 px-3 py-1.5 text-left text-sm"
          >
            <Trash2 className="size-3.5" />
            Delete
          </button>
        </div>
      )}
    </div>
  );
}
