"use client";

import {
  CheckCircle2,
  GitCompareArrows,
  Highlighter,
  RotateCcw,
} from "lucide-react";
import type { Contradiction, ContradictionQuote } from "@/lib/types";
import type { SourceHighlight } from "./SourcePane";
import { UnverifiedQuoteBadge } from "./StatusBadge";

interface ConflictsTabProps {
  contradictions: Contradiction[];
  onResolve: (id: string, chosen: "a" | "b") => void;
  onReopen: (id: string) => void;
  onHighlight: (highlight: SourceHighlight) => void;
}

function QuoteSide({
  label,
  quote,
  isChosen,
  onHighlight,
}: {
  label: string;
  quote: ContradictionQuote;
  isChosen: boolean;
  onHighlight: (highlight: SourceHighlight) => void;
}) {
  const canHighlight =
    quote.quoteVerification.status === "verified" &&
    quote.quoteVerification.startIndex !== null &&
    quote.quoteVerification.endIndex !== null;
  const isUnverified = quote.quoteVerification.status === "failed";

  return (
    <div
      className={`flex flex-col gap-2 rounded-lg border p-3 ${
        isChosen
          ? "border-2 border-solid border-[var(--confirmed-border)] bg-[var(--confirmed-bg)]/50"
          : isUnverified
          ? "border-dashed border-[var(--danger-border)] bg-[var(--danger-bg)]/40"
          : "border-solid border-[var(--border-default)] bg-[var(--bg-canvas)]"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="font-bold text-[var(--ink-primary)]">{label}</span>
          <span className="text-[var(--ink-muted)]">· {quote.sourceLabel}</span>
          {isChosen && (
            <span className="inline-flex items-center gap-1 rounded-full border border-[var(--confirmed-border)] bg-[var(--confirmed-bg)] px-2 py-0.5 text-[11px] font-semibold text-[var(--confirmed-ink)]">
              <CheckCircle2 aria-hidden="true" className="size-3" />
              <span>Selected</span>
            </span>
          )}
        </div>
        {canHighlight && (
          <button
            type="button"
            onClick={() =>
              onHighlight({
                sourceId: quote.sourceId,
                startIndex: quote.quoteVerification.startIndex!,
                endIndex: quote.quoteVerification.endIndex!,
                label: `${label} (${quote.sourceLabel})`,
              })
            }
            className="inline-flex items-center gap-1 rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2 py-0.5 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--unclear-bg)]"
          >
            <Highlighter aria-hidden="true" className="size-3" />
            <span>Highlight</span>
          </button>
        )}
      </div>

      <blockquote className="m-0 text-sm text-[var(--ink-primary)]">
        &ldquo;{quote.text}&rdquo;
      </blockquote>

      {isUnverified && (
        <div className="flex flex-col gap-1">
          <UnverifiedQuoteBadge />
          {quote.quoteVerification.reason && (
            <span className="text-xs text-[var(--danger-ink)]">
              {quote.quoteVerification.reason}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export function ConflictsTab({
  contradictions,
  onResolve,
  onReopen,
  onHighlight,
}: ConflictsTabProps) {
  const ordered = [...contradictions].sort((a, b) => {
    if (a.status !== b.status) return a.status === "open" ? -1 : 1;
    return 0;
  });

  const openCount = ordered.filter((c) => c.status === "open").length;

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-subtle)]/75 px-4 py-3 text-xs text-[var(--ink-secondary)]">
        <strong className="text-[var(--ink-primary)]">
          {openCount} open conflict{openCount === 1 ? "" : "s"}
        </strong>{" "}
        — items linked to an open conflict are automatically marked{" "}
        <strong className="text-[var(--ink-primary)]">Unclear</strong> with a
        Blocking client question added. You decide which quote is correct.
      </div>

      {ordered.length === 0 ? (
        <p className="m-0 rounded-xl border border-dotted border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-8 text-center text-sm text-[var(--ink-secondary)]">
          No contradictions detected between statements or client replies.
        </p>
      ) : (
        <ul className="m-0 flex list-none flex-col gap-4 p-0">
          {ordered.map((conflict) => {
            const isOpen = conflict.status === "open";
            return (
              <li
                key={conflict.id}
                className={`card-surface rounded-2xl p-4 sm:p-5 ${
                  isOpen
                    ? "!border-[var(--danger-border)]/75"
                    : "opacity-80"
                }`}
              >
                <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <GitCompareArrows
                        aria-hidden="true"
                        className={`size-4 ${
                          isOpen
                            ? "text-[var(--danger-border)]"
                            : "text-[var(--ink-muted)]"
                        }`}
                      />
                      <h3 className="m-0 text-sm font-semibold text-[var(--ink-primary)]">
                        {conflict.topic}
                      </h3>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-xs font-semibold ${
                          isOpen
                            ? "border-[var(--danger-border)] bg-[var(--danger-bg)] text-[var(--danger-ink)]"
                            : "border-[var(--confirmed-border)] bg-[var(--confirmed-bg)] text-[var(--confirmed-ink)]"
                        }`}
                      >
                        {isOpen ? "Open conflict" : "Resolved"}
                      </span>
                    </div>
                    <p className="mt-1 mb-0 text-xs text-[var(--ink-secondary)]">
                      {conflict.explanation}
                    </p>
                  </div>

                  {!isOpen && (
                    <button
                      type="button"
                      onClick={() => onReopen(conflict.id)}
                      className="inline-flex items-center gap-1 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
                    >
                      <RotateCcw aria-hidden="true" className="size-3.5" />
                      <span>Reopen</span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <QuoteSide
                    label="Quote A"
                    quote={conflict.quoteA}
                    isChosen={conflict.resolution?.chosen === "a"}
                    onHighlight={onHighlight}
                  />
                  <QuoteSide
                    label="Quote B"
                    quote={conflict.quoteB}
                    isChosen={conflict.resolution?.chosen === "b"}
                    onHighlight={onHighlight}
                  />
                </div>

                {isOpen ? (
                  <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[var(--border-default)] pt-3">
                    <span className="text-xs font-medium text-[var(--ink-secondary)]">
                      Which statement is correct?
                    </span>
                    <button
                      type="button"
                      onClick={() => onResolve(conflict.id, "a")}
                      className="btn-secondary rounded-lg px-3 py-1.5 text-xs font-medium"
                    >
                      Use Quote A
                      {conflict.quoteA.quoteVerification.status === "failed"
                        ? " (stays Unclear)"
                        : ""}
                    </button>
                    <button
                      type="button"
                      onClick={() => onResolve(conflict.id, "b")}
                      className="btn-secondary rounded-lg px-3 py-1.5 text-xs font-medium"
                    >
                      Use Quote B
                      {conflict.quoteB.quoteVerification.status === "failed"
                        ? " (stays Unclear)"
                        : ""}
                    </button>
                  </div>
                ) : (
                  conflict.resolution && (
                    <p className="mt-3 mb-0 border-t border-[var(--border-default)] pt-2 text-xs text-[var(--ink-secondary)]">
                      {conflict.resolution.summary}
                    </p>
                  )
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
