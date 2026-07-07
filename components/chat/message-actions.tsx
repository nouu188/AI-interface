"use client";

import { useState } from "react";
import { Copy, Check, Play, CircleStop, RotateCw } from "lucide-react";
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

/**
 * Action row shown under a completed assistant message: copy the reply, read it
 * aloud (Web Speech), and retry (regenerate). Mirrors image.png.
 */
export function MessageActions({
  text,
  onRetry,
}: {
  text: string;
  /** Provided only for the latest assistant turn — regenerates the response. */
  onRetry?: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard can be blocked (insecure context / permissions) — ignore.
    }
  }

  function toggleSpeak() {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    const synth = window.speechSynthesis;
    if (speaking) {
      synth.cancel();
      setSpeaking(false);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    synth.cancel();
    synth.speak(utterance);
    setSpeaking(true);
  }

  return (
    <TooltipProvider>
      <div className="mt-2 flex items-center gap-0.5">
        <ActionButton label={copied ? "Copied" : "Copy"} onClick={copy}>
        {copied ? (
          <Check className="size-4" strokeWidth={1.75} />
        ) : (
          <Copy className="size-4" strokeWidth={1.75} />
        )}
      </ActionButton>

      <ActionButton
        label={speaking ? "Stop" : "Read aloud"}
        onClick={toggleSpeak}
      >
        {speaking ? (
          <CircleStop className="size-4" strokeWidth={1.75} />
        ) : (
          <Play className="size-4" strokeWidth={1.75} />
        )}
      </ActionButton>

        {onRetry && (
          <ActionButton label="Retry" onClick={onRetry}>
            <RotateCw className="size-4" strokeWidth={1.75} />
          </ActionButton>
        )}
      </div>
    </TooltipProvider>
  );
}
