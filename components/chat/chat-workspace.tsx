"use client";

import { useState } from "react";
import type { ChatMessage, ChatSession } from "@/types/chat";
import type { ModelInfo } from "@/lib/ai/provider";
import { Sidebar } from "./sidebar";
import { ChatContainer } from "./chat-container";

function newSession(): ChatSession {
  return { id: crypto.randomUUID(), title: "New chat", messages: [] };
}

/** Derive a title from the first user message (trimmed to a short label). */
function deriveTitle(messages: ChatMessage[]): string | null {
  const firstUser = messages.find((m) => m.role === "user");
  if (!firstUser) return null;
  const text = firstUser.parts
    .filter((p): p is { type: "text"; text: string } => p.type === "text")
    .map((p) => p.text)
    .join(" ")
    .trim();
  if (!text) return null;
  return text.length > 40 ? `${text.slice(0, 40)}…` : text;
}

export function ChatWorkspace({ modelInfo }: { modelInfo: ModelInfo }) {
  const [sessions, setSessions] = useState<ChatSession[]>(() => [newSession()]);
  const [activeId, setActiveId] = useState<string>(() => sessions[0].id);
  // `sidebarOpen` drives the mobile drawer; `sidebarCollapsed` drives the
  // desktop show/hide. Kept separate because they mean different things per
  // breakpoint (drawer overlay vs. inline slide-away).
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  // Bumped on every "New chat" press so the hero entrance replays even when we
  // reuse an already-empty session (id unchanged → no remount).
  const [newChatNonce, setNewChatNonce] = useState(0);

  // One toggle for both breakpoints: collapse/expand on desktop, open/close the
  // drawer on mobile.
  function toggleSidebar() {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(min-width: 768px)").matches
    ) {
      setSidebarCollapsed((v) => !v);
    } else {
      setSidebarOpen((v) => !v);
    }
  }

  // `active` falls back to the first session if activeId ever goes stale.
  const active = sessions.find((s) => s.id === activeId) ?? sessions[0];

  function handleNew() {
    // Reuse an existing empty chat instead of stacking blank sessions.
    const empty = sessions.find((s) => s.messages.length === 0);
    if (empty) {
      setActiveId(empty.id);
    } else {
      const s = newSession();
      setSessions((prev) => [s, ...prev]);
      setActiveId(s.id);
    }
    setNewChatNonce((n) => n + 1);
    setSidebarOpen(false);
  }

  function handleSelect(id: string) {
    setActiveId(id);
    setSidebarOpen(false);
  }

  function handleDelete(id: string) {
    const remaining = sessions.filter((s) => s.id !== id);
    const list = remaining.length > 0 ? remaining : [newSession()];
    setSessions(list);
    // If we removed the active chat, move to the first remaining one.
    if (id === activeId) setActiveId(list[0].id);
  }

  function handleRename(id: string, title: string) {
    setSessions((prev) => prev.map((s) => (s.id === id ? { ...s, title } : s)));
  }

  function handleMessagesChange(messages: ChatMessage[]) {
    setSessions((prev) =>
      prev.map((s) => {
        if (s.id !== activeId) return s;
        // Auto-title from the first message only while still the default label.
        const title =
          s.title === "New chat" ? (deriveTitle(messages) ?? s.title) : s.title;
        return { ...s, messages, title };
      }),
    );
  }

  return (
    <div className="flex h-dvh overflow-hidden">
      <Sidebar
        sessions={sessions}
        activeId={activeId}
        modelInfo={modelInfo}
        open={sidebarOpen}
        collapsed={sidebarCollapsed}
        onClose={() => setSidebarOpen(false)}
        onToggle={toggleSidebar}
        onNew={handleNew}
        onSelect={handleSelect}
        onRename={handleRename}
        onDelete={handleDelete}
      />

      <main className="min-w-0 flex-1">
        <ChatContainer
          // Remount per session so useChat starts from that session's messages.
          key={active.id}
          initialMessages={active.messages}
          onMessagesChange={handleMessagesChange}
          title={active.title}
          newChatNonce={newChatNonce}
          sidebarCollapsed={sidebarCollapsed}
          onToggleSidebar={toggleSidebar}
        />
      </main>
    </div>
  );
}
