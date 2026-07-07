"use client";

import type { ChatMessage } from "@/types/chat";
import { MessageContent } from "./message-content";
import { MessageActions } from "./message-actions";
import { UserMessage } from "./user-message";
import { TypingIndicator } from "./typing-indicator";

/** Concatenate all text parts of a message (v5 messages are `parts`-based). */
function getText(message: ChatMessage): string {
  return message.parts
    .filter((p): p is { type: "text"; text: string } => p.type === "text")
    .map((p) => p.text)
    .join("");
}

export function MessageItem({
  message,
  isStreaming,
  onRetry,
  onResubmit,
  busy,
}: {
  message: ChatMessage;
  isStreaming: boolean;
  /** Regenerate handler — passed only for the latest assistant message. */
  onRetry?: () => void;
  /** Re-run from a user message with new text (edit) or same text (retry). */
  onResubmit?: (next: string) => void;
  /** Whether a response is currently streaming (disables resubmit). */
  busy?: boolean;
}) {
  const text = getText(message);

  if (message.role === "user") {
    // User turn: right-aligned bubble with timestamp + retry/edit/copy on hover.
    return <UserMessage text={text} onResubmit={onResubmit} busy={busy} />;
  }

  // Before the first token lands (fresh send OR regenerate), show only the
  // coral "thinking" spinner. It sits at the same left origin as the streamed
  // text, so the loading→answer transition stays put — no horizontal jump on
  // retry (the reply text simply replaces the spinner in place).
  if (text.length === 0 && isStreaming) {
    return <TypingIndicator />;
  }

  // Assistant turn: full-width editorial text on canvas (no per-message avatar,
  // matching the live app), with the action row beneath a completed reply.
  return (
    <div className="min-w-0">
      <MessageContent content={text} />
      {!isStreaming && <MessageActions text={text} onRetry={onRetry} />}
    </div>
  );
}
