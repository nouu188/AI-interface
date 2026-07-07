"use client";

import { memo, useState, type ReactNode } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

/** Recursively flatten a React children tree to its raw text (for copy). */
function toText(node: ReactNode): string {
  if (node == null || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(toText).join("");
  if (typeof node === "object" && "props" in node) {
    return toText((node as { props: { children?: ReactNode } }).props.children);
  }
  return "";
}

function CopyButton({ getText }: { getText: () => string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(getText());
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        } catch {
          // Clipboard can reject (permissions / insecure context) — fail silently.
        }
      }}
      aria-label={copied ? "Copied" : "Copy code"}
      className="text-on-dark-soft hover:text-on-dark inline-flex items-center gap-1.5 rounded-sm px-2 py-1 text-xs font-medium transition-colors"
    >
      {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
      {copied ? "Copied" : "Copy"}
    </button>
  );
}

/**
 * The dark `code-window-card` from DESIGN.md. Fenced code blocks are wrapped in
 * this chrome (language label + copy). `overflow-x-auto` keeps long lines from
 * breaking the layout — important while a block is still streaming (unclosed
 * ``` fences render fine because remark treats trailing text as code).
 */
function CodeWindow({ language, children }: { language?: string; children: ReactNode }) {
  return (
    <div className="bg-surface-dark my-4 overflow-hidden rounded-lg">
      <div className="border-on-dark/10 flex items-center justify-between border-b px-4 py-2">
        <span className="text-on-dark-soft font-mono text-xs tracking-wide">
          {language || "code"}
        </span>
        <CopyButton getText={() => toText(children)} />
      </div>
      <div className="bg-surface-dark-soft overflow-x-auto p-4">
        <pre className="text-on-dark font-mono text-[13px] leading-relaxed">
          {children}
        </pre>
      </div>
    </div>
  );
}

const components: Components = {
  // Fenced blocks arrive as <pre><code>. We render our window chrome and let the
  // nested <code> (highlighted by rehype) supply the content.
  pre({ children }) {
    const codeEl = Array.isArray(children) ? children[0] : children;
    const className =
      (codeEl as { props?: { className?: string } })?.props?.className ?? "";
    const language = /language-(\w+)/.exec(className)?.[1];
    return <CodeWindow language={language}>{children}</CodeWindow>;
  },
  code({ className, children, ...props }) {
    // Block code carries a highlight/language class; everything else is inline.
    const isBlock = /(?:hljs|language-)/.test(className ?? "");
    if (isBlock) {
      return (
        <code className={className} {...props}>
          {children}
        </code>
      );
    }
    return (
      <code className="bg-surface-cream-strong text-body-strong rounded-xs px-1.5 py-0.5 font-mono text-[0.85em]">
        {children}
      </code>
    );
  },
  a({ children, ...props }) {
    return (
      <a
        className="text-coral underline-offset-2 hover:underline"
        target="_blank"
        rel="noopener noreferrer"
        {...props}
      >
        {children}
      </a>
    );
  },
  h1: ({ children }) => <h1 className="mt-6 mb-3 text-2xl">{children}</h1>,
  h2: ({ children }) => <h2 className="mt-6 mb-3 text-xl">{children}</h2>,
  h3: ({ children }) => <h3 className="mt-5 mb-2 text-lg">{children}</h3>,
  p: ({ children }) => <p className="my-3 leading-relaxed">{children}</p>,
  ul: ({ children }) => <ul className="my-3 list-disc space-y-1 pl-6">{children}</ul>,
  ol: ({ children }) => <ol className="my-3 list-decimal space-y-1 pl-6">{children}</ol>,
  li: ({ children }) => <li className="leading-relaxed">{children}</li>,
  blockquote: ({ children }) => (
    <blockquote className="border-coral/40 text-ink-muted my-4 border-l-2 pl-4 italic">
      {children}
    </blockquote>
  ),
  hr: () => <hr className="border-hairline my-6" />,
  table: ({ children }) => (
    <div className="my-4 overflow-x-auto">
      <table className="border-hairline w-full border-collapse overflow-hidden rounded-lg border text-sm">
        {children}
      </table>
    </div>
  ),
  thead: ({ children }) => <thead className="bg-surface-card">{children}</thead>,
  th: ({ children }) => (
    <th className="border-hairline text-body-strong border px-3 py-2 text-left font-medium">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="border-hairline border px-3 py-2 align-top">{children}</td>
  ),
};

/** Renders assistant markdown. Memoized so completed messages don't re-render. */
export const MessageContent = memo(function MessageContent({
  content,
  className,
}: {
  content: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "text-body [&>*:first-child]:mt-0 [&>*:last-child]:mb-0",
        className,
      )}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[[rehypeHighlight, { detect: true, ignoreMissing: true }]]}
        components={components}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
});
