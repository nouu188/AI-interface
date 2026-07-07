import type { UIMessage } from "ai";

/**
 * The message shape shared across the chat UI. AI SDK messages are `parts`-based
 * (each message has a `role` and a `parts[]` array rendered by `part.type`).
 * Aliased here so UI components depend on our type, not the SDK import directly —
 * this is the seam where message metadata (timestamps, model, etc.) would attach
 * later without touching every component.
 */
export type ChatMessage = UIMessage;

/** Request body sent by the client transport to the chat route. */
export interface ChatRequestBody {
  messages: ChatMessage[];
}

/**
 * A single conversation in the sidebar. Held in client state for the current
 * browser session only (no persistence yet) — the shape is DB-ready for later.
 */
export interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
}
