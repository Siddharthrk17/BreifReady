"use client";

import { FileText, MessageSquarePlus, X } from "lucide-react";
import { useEffect, useRef } from "react";
import type { SourceDocument } from "@/lib/types";
import { useLanguage } from "./LanguageProvider";

export interface SourceHighlight {
  sourceId: string;
  startIndex: number;
  endIndex: number;
  label?: string;
}

interface SourcePaneProps {
  sources: SourceDocument[];
  activeSourceId: string;
  onSelectSource: (sourceId: string) => void;
  highlight: SourceHighlight | null;
  onClearHighlight: () => void;
  onAddReply?: () => void;
}

export function SourcePane({
  sources,
  activeSourceId,
  onSelectSource,
  highlight,
  onClearHighlight,
  onAddReply,
}: SourcePaneProps) {
  const asideRef = useRef<HTMLElement>(null);
  const markRef = useRef<HTMLElement>(null);
  const { messages } = useLanguage();

  const activeSource =
    sources.find((source) => source.id === activeSourceId) ?? sources[0];

  const hasValidHighlight =
    Boolean(activeSource) &&
    highlight !== null &&
    highlight.sourceId === activeSource?.id &&
    highlight.startIndex >= 0 &&
    highlight.endIndex > highlight.startIndex &&
    highlight.endIndex <= (activeSource?.text.length ?? 0);

  useEffect(() => {
    if (!hasValidHighlight || !markRef.current) return;
    markRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [hasValidHighlight, highlight?.sourceId, highlight?.startIndex, highlight?.endIndex]);

  if (!activeSource) return null;

  const before = hasValidHighlight
    ? activeSource.text.slice(0, highlight!.startIndex)
    : activeSource.text;
  const matched = hasValidHighlight
    ? activeSource.text.slice(highlight!.startIndex, highlight!.endIndex)
    : "";
  const after = hasValidHighlight
    ? activeSource.text.slice(highlight!.endIndex)
    : "";

  return (
    <aside
      ref={asideRef}
      id="source-pane"
      aria-label="Original source text"
      className="card-surface flex min-w-0 flex-col overflow-hidden rounded-2xl lg:sticky lg:top-[4.75rem] lg:max-h-[calc(100dvh-5.75rem)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-default)] bg-[var(--bg-canvas)]/70 px-4 py-3">
        <div className="flex items-center gap-2">
          <FileText aria-hidden="true" className="size-4 text-[var(--accent-indigo)]" />
          <h2 className="m-0 text-sm font-semibold text-[var(--ink-primary)]">
            {messages.sourceText}
          </h2>
          <span className="rounded-full bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[11px] font-medium tabular-nums text-[var(--ink-muted)]">
            {sources.length}
          </span>
        </div>
        {onAddReply && (
          <button
            type="button"
            onClick={onAddReply}
            className="btn-secondary inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium"
          >
            <MessageSquarePlus aria-hidden="true" className="size-3.5 text-[var(--accent-indigo)]" />
            <span>{messages.addClientReply}</span>
          </button>
        )}
      </div>

      {sources.length > 1 && (
        <div className="flex gap-1 overflow-x-auto border-b border-[var(--border-default)] px-3 py-2">
          {sources.map((source) => {
            const selected = source.id === activeSource.id;
            const hasActiveMark = highlight?.sourceId === source.id;
            return (
              <button
                key={source.id}
                type="button"
                aria-pressed={selected}
                onClick={() => onSelectSource(source.id)}
                className={`flex-none rounded-lg border px-2.5 py-1 text-xs font-medium ${
                  selected
                    ? "border-[var(--accent-indigo)]/35 bg-[var(--accent-soft)] text-[var(--ink-primary)]"
                    : "border-transparent text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]"
                }`}
              >
                {source.label}
                {hasActiveMark ? " (highlighted)" : ""}
              </button>
            );
          })}
        </div>
      )}

      {hasValidHighlight && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--highlight-border)] bg-[var(--unclear-bg)] px-4 py-2 text-xs text-[var(--unclear-ink)]"
        >
          <span>
            Highlighted quote
            {highlight?.label ? `: ${highlight.label}` : ""}
          </span>
          <button
            type="button"
            onClick={onClearHighlight}
            className="inline-flex items-center gap-1 rounded border border-[var(--highlight-border)] bg-[var(--bg-surface)] px-2 py-0.5 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
          >
            <X aria-hidden="true" className="size-3" />
            <span>{messages.clearHighlight}</span>
          </button>
        </div>
      )}

      <div className="pane-scroll min-h-[10rem] flex-1 overflow-y-auto px-4 py-4">
        <div className="mb-2 flex items-center justify-between gap-2 text-xs text-[var(--ink-muted)]">
          <span className="font-semibold text-[var(--ink-secondary)]">
            {activeSource.label}
          </span>
          <span>Click any quoted item to highlight</span>
        </div>
        <div className="whitespace-pre-wrap break-words font-sans text-sm leading-relaxed text-[var(--ink-primary)]">
          {before}
          {hasValidHighlight && (
            <mark
              ref={markRef}
              className="rounded-xs border-b-2 border-[var(--highlight-border)] bg-[var(--highlight-bg)] px-0.5 text-[var(--ink-primary)]"
            >
              {matched}
            </mark>
          )}
          {after}
        </div>
      </div>
    </aside>
  );
}
