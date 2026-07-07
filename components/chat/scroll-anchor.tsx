"use client";

import { ArrowDown } from "lucide-react";

/**
 * "Scroll to bottom" button — surfaced only when the user has scrolled up away
 * from a live conversation (see useAutoScroll). Styled as the DESIGN.md
 * button-icon-circular (36px, canvas fill, hairline border).
 */
export function ScrollToBottomButton({ onClick }: { onClick: () => void }) {
  return (
    <div className="pointer-events-none absolute inset-x-0 -top-12 flex justify-center">
      <button
        type="button"
        onClick={onClick}
        aria-label="Scroll to latest"
        className="border-hairline bg-canvas text-ink pointer-events-auto grid size-9 place-items-center rounded-full border shadow-[0_1px_3px_rgba(20,20,19,0.08)] transition-colors hover:bg-surface-soft"
      >
        <ArrowDown className="size-4" />
      </button>
    </div>
  );
}
