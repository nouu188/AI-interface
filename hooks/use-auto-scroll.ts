"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Smart auto-scroll for a streaming message list.
 *
 * Keeps the viewport pinned to the bottom as new tokens arrive, but the moment
 * the user scrolls up (to re-read something) it releases the pin and stops
 * yanking them back — surfacing a "scroll to bottom" affordance instead.
 *
 * Pass a value that changes on every render you want to react to (e.g. a
 * streaming tick or the messages array) as `watch`.
 */
export function useAutoScroll<T>(watch: T) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  // Ref (not state) so the scroll effect reads the latest pin without re-subscribing.
  const pinnedRef = useRef(true);
  const [isAtBottom, setIsAtBottom] = useState(true);

  const scrollToBottom = useCallback((behavior: ScrollBehavior = "smooth") => {
    pinnedRef.current = true;
    setIsAtBottom(true);
    endRef.current?.scrollIntoView({ behavior, block: "end" });
  }, []);

  const handleScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    // Within ~80px of the bottom counts as "at bottom" — tolerant of sub-pixel
    // rounding and the trailing whitespace below the last message.
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    const atBottom = distanceFromBottom < 80;
    pinnedRef.current = atBottom;
    setIsAtBottom(atBottom);
  }, []);

  // On content growth (new tokens / messages): follow only if still pinned.
  // Instant scroll here avoids per-token animation jank and honors reduced-motion.
  useEffect(() => {
    if (pinnedRef.current) {
      endRef.current?.scrollIntoView({ block: "end" });
    }
  }, [watch]);

  return { scrollRef, endRef, isAtBottom, scrollToBottom, handleScroll };
}
