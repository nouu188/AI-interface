"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import {
  PanelLeft,
  RefreshCw,
  TriangleAlert,
  ChevronDown,
  ChevronRight,
  FileText,
  Share,
  Code2,
  Pencil,
  Briefcase,
  Lightbulb,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Popover,
  PopoverAnchor,
  PopoverContent,
} from "@/components/ui/popover";
import { useAutoScroll } from "@/hooks/use-auto-scroll";
import type { ChatMessage } from "@/types/chat";
import { MessageList } from "./message-list";
import { ChatInput } from "./chat-input";
import { ScrollToBottomButton } from "./scroll-anchor";
import { SpikeMark } from "./spike-mark";

// The signed-in user's given name — drives the greeting (matches the sidebar).
const USER_FIRST_NAME = "Thịnh";

// Quick-start chips under the composer. Clicking one opens a panel of
// suggestions below the composer; hovering a suggestion previews its expanded
// prompt as ghost text in the composer, clicking it fills the composer.
const CHIPS: { icon: LucideIcon; label: string; suggestions: string[] }[] = [
  {
    icon: Code2,
    label: "Code",
    suggestions: [
      "Debug an error in my code",
      "Explain this code step by step",
      "Write a well-tested function",
      "Review my code for improvements",
      "Refactor this for readability",
    ],
  },
  {
    icon: Pencil,
    label: "Write",
    suggestions: [
      "Draft an outline for my project",
      "Create engaging headlines",
      "Help me develop a unique voice for an audience",
      "Create user documentation",
      "Write video scripts",
    ],
  },
  {
    icon: Briefcase,
    label: "Career chat",
    suggestions: [
      "Review my resume and suggest improvements",
      "Prepare me for an upcoming interview",
      "Write a tailored cover letter",
      "Give me advice on growing my career",
    ],
  },
  {
    icon: Lightbulb,
    label: "Claude's choice",
    suggestions: [
      "Surprise me with something interesting to learn",
      "Tell me a fascinating fact I don't know",
      "Brainstorm ideas for a weekend project",
      "Explain a complex topic in simple terms",
    ],
  },
];

// Expand a short suggestion into the full prompt shown in the composer — mirrors
// the way the live app fleshes out a picked suggestion.
function expandPrompt(title: string): string {
  const t = title.charAt(0).toLowerCase() + title.slice(1);
  return `Hi Claude! Could you ${t}? If you need more information from me, ask me 1-2 key questions right away. If you think I should just get started, go ahead and I'll refine from there.`;
}

/** Time-of-day greeting word, matched to the live app ("Evening, …"). */
function greetingFor(hour: number): string {
  if (hour < 12) return "Morning";
  if (hour < 18) return "Afternoon";
  return "Evening";
}

function ErrorBanner({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="border-error/30 bg-error/5 text-error flex items-center gap-3 rounded-lg border px-4 py-3">
      <TriangleAlert className="size-4 shrink-0" />
      <span className="flex-1 text-sm">
        Something went wrong generating a response.
      </span>
      <button
        type="button"
        onClick={onRetry}
        className="text-error inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-sm font-medium hover:underline"
      >
        <RefreshCw className="size-3.5" />
        Retry
      </button>
    </div>
  );
}

interface ChatContainerProps {
  /** Initial messages for this session (mount-time only; container is keyed per session). */
  initialMessages?: ChatMessage[];
  /** Called whenever this session's messages change — lets the parent persist + title it. */
  onMessagesChange?: (messages: ChatMessage[]) => void;
  /** Current session title, shown in the header. */
  title?: string;
  /** Increments on each "New chat" press — replays the hero entrance. */
  newChatNonce?: number;
  /** Whether the sidebar is collapsed on desktop (shows the expand button). */
  sidebarCollapsed?: boolean;
  /** Toggle the sidebar (collapse/expand on desktop, drawer on mobile). */
  onToggleSidebar?: () => void;
}

export function ChatContainer({
  initialMessages,
  onMessagesChange,
  title,
  newChatNonce = 0,
  sidebarCollapsed = false,
  onToggleSidebar,
}: ChatContainerProps) {
  // Create the transport once. The route lives at /api/chat and receives the
  // full `messages` array (v5 default transport contract).
  const [transport] = useState(
    () => new DefaultChatTransport({ api: "/api/chat" }),
  );

  const { messages, sendMessage, setMessages, status, stop, error, regenerate } =
    useChat({
      transport,
      messages: initialMessages,
    });

  const [input, setInput] = useState("");
  // Which suggestion chip's popover is open, and the full prompt currently
  // hovered inside it (previewed as ghost text in the composer).
  const [openChip, setOpenChip] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const activeChip = CHIPS.find((c) => c.label === openChip);

  // Pressing "New chat" always lands on a clean composer.
  useEffect(() => {
    setInput("");
    setOpenChip(null);
    setPreview(null);
    setHoverIdx(null);
  }, [newChatNonce]);

  // Greeting defaults to "Evening" (stable for SSR) then corrects on mount to
  // the client's local time — avoids a hydration mismatch.
  const [greeting, setGreeting] = useState("Evening");
  useEffect(() => {
    setGreeting(greetingFor(new Date().getHours()));
  }, []);

  const { scrollRef, endRef, isAtBottom, scrollToBottom, handleScroll } =
    useAutoScroll(messages);

  // Sync messages up to the parent without re-subscribing on every render:
  // hold the latest callback in a ref so the sync effect depends only on `messages`.
  const onChangeRef = useRef(onMessagesChange);
  useEffect(() => {
    onChangeRef.current = onMessagesChange;
  });
  useEffect(() => {
    onChangeRef.current?.(messages);
  }, [messages]);

  const isEmpty = messages.length === 0;

  function send(text: string) {
    sendMessage({ text });
    setInput("");
    // A brand-new turn should always snap the user to the bottom.
    scrollToBottom("auto");
  }

  // Re-run the conversation from a user message: drop that message and every
  // turn after it, then send `next` (unchanged text = retry; new text = edit).
  function resubmitFrom(id: string, next: string) {
    if (status === "submitted" || status === "streaming") return;
    const idx = messages.findIndex((m) => m.id === id);
    if (idx === -1) return;
    setMessages(messages.slice(0, idx));
    sendMessage({ text: next });
    scrollToBottom("auto");
  }

  return (
    <div className="flex h-full flex-col">
      <header className="flex h-14 shrink-0 items-center justify-end gap-2 px-3 sm:px-4">
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            aria-label="Chat details"
            className="text-ink-muted hover:bg-surface-card hover:text-ink grid size-9 place-items-center rounded-md transition-colors"
          >
            <FileText className="size-4.5" strokeWidth={1.75} />
          </button>
          <button
            type="button"
            className="border-hairline text-ink hover:bg-surface-card flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-sm font-medium transition-colors"
          >
            <Share className="size-4" strokeWidth={1.75} />
            Share
          </button>
        </div>
      </header>

      {isEmpty ? (
        // Initial / new-chat state — centered greeting, composer, and chips.
        // Keyed by the nonce so the staggered entrance replays on every press.
        <div
          key={newChatNonce}
          className="flex flex-1 flex-col items-center justify-center overflow-y-auto px-4 py-8 mb-30"
        >
          <div className="w-full max-w-2xl">
            <div
              className="hero-enter mb-8 flex items-center justify-center gap-3"
              style={{ animationDelay: "40ms" }}
            >
              <SpikeMark className="text-coral size-8 sm:size-9" />
              <h1 className="text-ink font-serif text-4xl tracking-tight sm:text-5xl">
                {greeting}, {USER_FIRST_NAME}
              </h1>
            </div>

            <Popover
              open={openChip !== null}
              onOpenChange={(o) => {
                if (!o) {
                  setOpenChip(null);
                  setPreview(null);
                  setHoverIdx(null);
                }
              }}
            >
              {/* Anchor the panel to the composer so it drops full-width below it. */}
              <PopoverAnchor asChild>
                <div className="hero-enter" style={{ animationDelay: "150ms" }}>
                  <ChatInput
                    value={input}
                    onValueChange={setInput}
                    onSubmit={send}
                    status={status}
                    onStop={stop}
                    // Hovering a suggestion previews its expanded prompt (ghost).
                    placeholder={preview ?? "How can I help you today?"}
                    size="hero"
                  />
                </div>
              </PopoverAnchor>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                {CHIPS.map(({ icon: Icon, label }, i) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() =>
                      setOpenChip((cur) => (cur === label ? null : label))
                    }
                    style={{ animationDelay: `${240 + i * 60}ms` }}
                    className={cn(
                      "hero-enter border-hairline text-ink hover:bg-surface-card flex items-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors",
                      openChip === label ? "bg-surface-card" : "bg-surface-card/70",
                    )}
                  >
                    <Icon className="text-ink-muted size-4" strokeWidth={1.75} />
                    {label}
                  </button>
                ))}
              </div>

              {/* Full-width panel below the composer (covers the chips row). */}
              <PopoverContent
                side="bottom"
                align="center"
                sideOffset={8}
                onOpenAutoFocus={(e) => e.preventDefault()}
                onMouseLeave={() => {
                  setPreview(null);
                  setHoverIdx(null);
                }}
                className="w-[min(38rem,calc(100vw-2rem))] p-0"
              >
                {activeChip && (
                  <>
                    <div className="flex items-center justify-between px-4 py-3">
                      <div className="text-ink-muted flex items-center gap-2 text-sm">
                        <activeChip.icon
                          className="size-4"
                          strokeWidth={1.75}
                        />
                        {activeChip.label}
                      </div>
                      <button
                        type="button"
                        onClick={() => setOpenChip(null)}
                        aria-label="Close"
                        className="text-ink-muted hover:bg-surface-cream-strong hover:text-ink grid size-7 place-items-center rounded-md transition-colors"
                      >
                        <X className="size-4" strokeWidth={1.75} />
                      </button>
                    </div>

                    <div className="px-1.5 pb-1.5">
                      {activeChip.suggestions.map((s, idx) => (
                        <Fragment key={s}>
                          {idx > 0 && (
                            <div
                              className={cn(
                                "bg-hairline-soft mx-3 h-px transition-opacity",
                                (hoverIdx === idx || hoverIdx === idx - 1) &&
                                  "opacity-0",
                              )}
                            />
                          )}
                          <button
                            type="button"
                            onMouseEnter={() => {
                              setHoverIdx(idx);
                              setPreview(expandPrompt(s));
                            }}
                            onFocus={() => {
                              setHoverIdx(idx);
                              setPreview(expandPrompt(s));
                            }}
                            onClick={() => {
                              setInput(expandPrompt(s));
                              setOpenChip(null);
                              setPreview(null);
                              setHoverIdx(null);
                            }}
                            className="group text-ink hover:bg-surface-cream-strong flex w-full items-center justify-between gap-3 rounded-lg px-3 py-3 text-left text-[15px] transition-colors"
                          >
                            <span className="truncate">{s}</span>
                            <ChevronRight className="text-ink-muted size-4 shrink-0 opacity-0 transition-opacity group-hover:opacity-100" />
                          </button>
                        </Fragment>
                      ))}
                    </div>
                  </>
                )}
              </PopoverContent>
            </Popover>
          </div>
        </div>
      ) : (
        <>
          <div
            ref={scrollRef}
            onScroll={handleScroll}
            className="flex-1 overflow-y-auto"
          >
            <div className="mx-auto w-full max-w-3xl px-4 py-8">
              <div className="flex flex-col gap-8">
                <MessageList
                  messages={messages}
                  status={status}
                  onRetry={() => regenerate()}
                  onResubmitFrom={resubmitFrom}
                />
                {error && <ErrorBanner onRetry={() => regenerate()} />}
              </div>
              <div ref={endRef} className="h-px" />
            </div>
          </div>

          <div className="shrink-0">
            <div className="relative mx-auto w-full max-w-3xl px-4 pb-4">
              {!isAtBottom && (
                <ScrollToBottomButton
                  onClick={() => scrollToBottom("smooth")}
                />
              )}
              <ChatInput
                value={input}
                onValueChange={setInput}
                onSubmit={send}
                status={status}
                onStop={stop}
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
