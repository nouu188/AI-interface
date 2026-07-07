"use client";

import {
  Plus,
  Search,
  PanelLeft,
  MessageSquare,
  FolderClosed,
  Shapes,
  SlidersHorizontal,
  Code2,
  Palette,
  Boxes,
  Box,
  ChevronsUpDown,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ChatSession } from "@/types/chat";
import type { ModelInfo } from "@/lib/ai/provider";
import { cn } from "@/lib/utils";
import { SessionItem } from "./session-item";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  TooltipProvider,
} from "@/components/ui/tooltip";

interface SidebarProps {
  sessions: ChatSession[];
  activeId: string;
  modelInfo: ModelInfo;
  /** Mobile drawer open state. */
  open: boolean;
  /** Desktop collapsed (icon-rail) state. */
  collapsed: boolean;
  /** Close the mobile drawer (backdrop). */
  onClose: () => void;
  /** Toggle: collapse/expand on desktop, open/close drawer on mobile. */
  onToggle: () => void;
  onNew: () => void;
  onSelect: (id: string) => void;
  onRename: (id: string, title: string) => void;
  onDelete: (id: string) => void;
}

/** A static nav row (icon + label) used for the primary + product links. */
function NavItem({ icon: Icon, label }: { icon: LucideIcon; label: string }) {
  return (
    <button
      type="button"
      className="text-body hover:bg-surface-card hover:text-ink flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left text-sm transition-colors"
    >
      <Icon className="size-4.5 shrink-0" strokeWidth={1.75} />
      <span className="truncate">{label}</span>
    </button>
  );
}

/** A small uppercase section label. */
function SectionLabel({
  children,
  action,
}: {
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between px-2.5 pt-4 pb-1.5">
      <span className="text-ink-muted-soft text-xs font-medium">{children}</span>
      {action}
    </div>
  );
}

/** An icon-only button in the collapsed rail, with a right-side tooltip label. */
function RailButton({
  label,
  onClick,
  icon: Icon,
  children,
}: {
  label: string;
  onClick?: () => void;
  icon?: LucideIcon;
  children?: React.ReactNode;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          onClick={onClick}
          aria-label={label}
          className="text-body hover:bg-surface-card hover:text-ink grid size-9 shrink-0 place-items-center rounded-lg transition-colors"
        >
          {children ??
            (Icon ? <Icon className="size-4.5" strokeWidth={1.75} /> : null)}
        </button>
      </TooltipTrigger>
      <TooltipContent side="right">{label}</TooltipContent>
    </Tooltip>
  );
}

// Static demo content mirroring the reference screenshot (image.png).
const MAIN_NAV = [
  { icon: MessageSquare, label: "Chats" },
  { icon: FolderClosed, label: "Projects" },
  { icon: Shapes, label: "Artifacts" },
  { icon: SlidersHorizontal, label: "Customize" },
] as const;

const PRODUCTS = [
  { icon: Code2, label: "Code" },
  { icon: Palette, label: "Design" },
] as const;

const STARRED = [
  { icon: Boxes, label: "Ask Bosch" },
  { icon: Box, label: "Thuần Vibe" },
  { icon: Box, label: "Once" },
] as const;

export function Sidebar({
  sessions,
  activeId,
  open,
  collapsed,
  onClose,
  onToggle,
  onNew,
  onSelect,
  onRename,
  onDelete,
}: SidebarProps) {
  return (
    <>
      {/* Backdrop — mobile only, when open */}
      {open && (
        <div
          className="fixed inset-0 z-20 bg-black/50 md:hidden"
          onClick={onClose}
          aria-hidden
        />
      )}

      <aside
        className={cn(
          "bg-surface-soft border-hairline fixed inset-y-0 left-0 z-30 flex w-72 shrink-0 flex-col overflow-hidden border-r transition-transform duration-200",
          // Desktop: inline in the flex row; collapse animates the width down to
          // a narrow icon rail (content stays fixed-width, aside clips it).
          "md:static md:z-auto md:translate-x-0 md:transition-[width] md:duration-300 md:ease-in-out",
          open ? "translate-x-0" : "-translate-x-full", // mobile drawer
          collapsed && "md:w-16", // desktop collapsed rail
        )}
        aria-label="Conversations"
      >
        {collapsed ? (
          /* ---------- Collapsed icon rail (desktop) ---------- */
          <TooltipProvider delayDuration={200}>
            <div className="flex h-full w-16 flex-col items-center gap-1 py-3">
              <RailButton
                label="Open sidebar"
                onClick={onToggle}
                icon={PanelLeft}
              />

              <RailButton label="New chat" onClick={onNew}>
                <span className="border-ink-muted-soft grid size-5 place-items-center rounded-full border">
                  <Plus className="size-3" strokeWidth={2.25} />
                </span>
              </RailButton>

              {MAIN_NAV.map((n) => (
                <RailButton key={n.label} label={n.label} icon={n.icon} />
              ))}

              <div className="my-1 h-px w-6" />

              {PRODUCTS.map((p) => (
                <RailButton key={p.label} label={p.label} icon={p.icon} />
              ))}

              <div className="flex-1" />

              <RailButton label="Thịnh Dương">
                <span className="bg-coral text-on-primary grid size-7 place-items-center rounded-full text-xs font-medium">
                  T
                </span>
              </RailButton>
            </div>
          </TooltipProvider>
        ) : (
          /* ---------- Expanded sidebar ---------- */
          <div className="flex h-full w-72 flex-col">
            {/* Brand + top controls */}
            <div className="flex h-14 shrink-0 items-center justify-between px-4">
              <span className="text-ink font-serif text-2xl leading-none tracking-tight">
                DateMev
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-label="Search"
                  className="text-ink-muted hover:bg-surface-card hover:text-ink grid size-8 place-items-center rounded-md transition-colors"
                >
                  <Search className="size-4.5" strokeWidth={1.75} />
                </button>
                <button
                  type="button"
                  onClick={onToggle}
                  aria-label="Collapse sidebar"
                  className="text-ink-muted hover:bg-surface-card hover:text-ink grid size-8 place-items-center rounded-md transition-colors"
                >
                  <PanelLeft className="size-4.5" strokeWidth={1.75} />
                </button>
              </div>
            </div>

            {/* Scrollable nav body */}
            <div className="flex-1 overflow-y-auto px-3 pb-2">
              {/* Primary nav */}
              <div className="flex flex-col gap-0.5">
                <button
                  type="button"
                  onClick={onNew}
                  className="text-body hover:bg-surface-card hover:text-ink flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left text-sm transition-colors"
                >
                  <span className="border-ink-muted-soft grid size-4.5 shrink-0 place-items-center rounded-full border">
                    <Plus className="size-3" strokeWidth={2.25} />
                  </span>
                  <span>New chat</span>
                </button>
                {MAIN_NAV.map((n) => (
                  <NavItem key={n.label} icon={n.icon} label={n.label} />
                ))}
              </div>

              {/* Products */}
              <SectionLabel>Products</SectionLabel>
              <div className="flex flex-col gap-0.5">
                {PRODUCTS.map((p) => (
                  <NavItem key={p.label} icon={p.icon} label={p.label} />
                ))}
              </div>

              {/* Starred */}
              <SectionLabel>Starred</SectionLabel>
              <div className="flex flex-col gap-0.5">
                {STARRED.map((s) => (
                  <NavItem key={s.label} icon={s.icon} label={s.label} />
                ))}
              </div>

              {/* Recents */}
              <SectionLabel
                action={
                  <button
                    type="button"
                    aria-label="Filter recents"
                    className="text-ink-muted-soft hover:text-ink transition-colors"
                  >
                    <SlidersHorizontal className="size-3.5" strokeWidth={1.75} />
                  </button>
                }
              >
                Recents
              </SectionLabel>
              <ul className="flex flex-col gap-0.5">
                {sessions.map((s) => (
                  <li key={s.id}>
                    <SessionItem
                      title={s.title}
                      active={s.id === activeId}
                      onSelect={() => onSelect(s.id)}
                      onRename={(t) => onRename(s.id, t)}
                      onDelete={() => onDelete(s.id)}
                    />
                  </li>
                ))}
              </ul>
            </div>

            {/* User footer */}
            <div className="shrink-0 p-3">
              <button
                type="button"
                className="hover:bg-surface-card flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left transition-colors"
              >
                <span className="bg-coral text-on-primary grid size-7 shrink-0 place-items-center rounded-full text-xs font-medium">
                  T
                </span>
                <span className="min-w-0 flex-1">
                  <span className="text-ink block truncate text-sm font-medium">
                    Thịnh Dương
                  </span>
                  <span className="text-ink-muted-soft block truncate text-xs">
                    Bosch
                  </span>
                </span>
                <ChevronsUpDown
                  className="text-ink-muted-soft size-4 shrink-0"
                  strokeWidth={1.75}
                />
              </button>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
