"use client";

import type { ChatMessage } from "@/types/chat";
import type { ChatStatus } from "ai";
import { MessageItem } from "./message-item";
import { TypingIndicator } from "./typing-indicator";

export function MessageList({
  messages,
  status,
  onRetry,
  onResubmitFrom,
}: {
  messages: ChatMessage[];
  status: ChatStatus;
  onRetry?: () => void;
  /** Re-run the conversation from a given message id with new text. */
  onResubmitFrom?: (id: string, next: string) => void;
}) {
  const isBusy = status === "submitted" || status === "streaming";
  const lastIndex = messages.length - 1;
  // While busy but no assistant turn has appeared yet (request just submitted),
  // show a standalone thinking spinner so feedback is immediate on send.
  const showPending = isBusy && messages[lastIndex]?.role === "user";

  return (
    <div
      role="log"
      aria-live="polite"
      aria-label="Conversation"
      aria-busy={isBusy}
      className="flex flex-col gap-8"
    >
      {messages.map((message, i) => (
        <MessageItem
          key={message.id}
          message={message}
          // Only the final assistant message is "live" during a response.
          isStreaming={isBusy && i === lastIndex && message.role === "assistant"}
          // Retry only makes sense on the latest assistant turn (regenerate).
          onRetry={
            i === lastIndex && message.role === "assistant" && !isBusy
              ? onRetry
              : undefined
          }
          busy={isBusy}
          onResubmit={
            message.role === "user" && onResubmitFrom
              ? (next) => onResubmitFrom(message.id, next)
              : undefined
          }
        />
      ))}
      {showPending && <TypingIndicator />}
    </div>
  );
}
