"use client";

import {
  Check,
  CheckCheck,
  Highlighter,
  MessageSquareText,
  X,
} from "lucide-react";
import { countPendingInBatch } from "@/lib/reply-merge";
import {
  CATEGORY_LABELS,
  type ChangeDecision,
  type PendingReplyBatch,
} from "@/lib/types";
import type { SourceHighlight } from "./SourcePane";
import {
  ItemStatusBadge,
  ManualEditBadge,
  PriorityBadge,
  UnverifiedQuoteBadge,
} from "./StatusBadge";

interface PendingChangesPanelProps {
  batches: PendingReplyBatch[];
  onItemDecision: (
    batchId: string,
    changeId: string,
    decision: Exclude<ChangeDecision, "pending">
  ) => void;
  onQuestionDecision: (
    batchId: string,
    qChangeId: string,
    decision: Exclude<ChangeDecision, "pending">
  ) => void;
  onAcceptAllSafe: (batchId: string) => void;
  onRejectAllPending: (batchId: string) => void;
  onDismissBatch: (batchId: string) => void;
  onHighlight: (highlight: SourceHighlight) => void;
}

export function PendingChangesPanel({
  batches,
  onItemDecision,
  onQuestionDecision,
  onAcceptAllSafe,
  onRejectAllPending,
  onDismissBatch,
  onHighlight,
}: PendingChangesPanelProps) {
  if (batches.length === 0) return null;

  return (
    <div className="flex flex-col gap-3">
      {batches.map((batch) => {
        const pendingCount = countPendingInBatch(batch);
        const safePendingCount =
          batch.itemChanges.filter(
            (c) => c.decision === "pending" && !c.isManualTarget
          ).length +
          batch.questionChanges.filter(
            (q) => q.decision === "pending" && !q.isManualTarget
          ).length;
        const manualPendingCount = pendingCount - safePendingCount;
        const hasChanges =
          batch.itemChanges.length > 0 || batch.questionChanges.length > 0;

        return (
          <section
            key={batch.id}
            aria-label={`Proposed changes from ${batch.sourceLabel}`}
            className="card-surface rounded-2xl !border-[var(--accent-indigo)]/35 p-4 sm:p-5"
          >
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-default)] pb-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <MessageSquareText
                    aria-hidden="true"
                    className="size-4 text-[var(--accent-indigo)]"
                  />
                  <h2 className="m-0 text-sm font-semibold text-[var(--ink-primary)]">
                    Changes from {batch.sourceLabel}
                  </h2>
                  <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--ink-primary)]">
                    {pendingCount === 0
                      ? "All reviewed"
                      : `${pendingCount} pending`}
                  </span>
                </div>
                <p className="mt-1 mb-0 text-xs text-[var(--ink-secondary)]">
                  {batch.summary}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {safePendingCount > 0 && (
                  <button
                    type="button"
                    onClick={() => onAcceptAllSafe(batch.id)}
                    className="btn-primary inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium"
                  >
                    <CheckCheck aria-hidden="true" className="size-3.5" />
                    <span>
                      Accept {safePendingCount} unedited
                    </span>
                  </button>
                )}
                {pendingCount > 0 && (
                  <button
                    type="button"
                    onClick={() => onRejectAllPending(batch.id)}
                    className="rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
                  >
                    Reject remaining
                  </button>
                )}
                {pendingCount === 0 && (
                  <button
                    type="button"
                    onClick={() => onDismissBatch(batch.id)}
                    className="rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
                  >
                    Dismiss
                  </button>
                )}
              </div>
            </div>

            {manualPendingCount > 0 && (
              <p className="mt-3 mb-0 rounded-md border border-dashed border-[var(--unclear-border)] bg-[var(--unclear-bg)] px-3 py-2 text-xs text-[var(--unclear-ink)]">
                {manualPendingCount} proposed change
                {manualPendingCount === 1 ? " affects" : "s affect"} a manually
                edited item and will never be overwritten automatically. Review
                and accept or reject individually below.
              </p>
            )}

            {!hasChanges ? (
              <p className="mt-3 mb-0 text-xs text-[var(--ink-secondary)]">
                No brief updates were detected in {batch.sourceLabel}. The reply
                is still saved in the Source text pane.
              </p>
            ) : (
              <div className="mt-3 flex flex-col gap-3">
                {batch.itemChanges.map((change) => {
                  const canHighlight =
                    change.after.quoteVerification.status === "verified" &&
                    change.after.quoteVerification.startIndex !== null &&
                    change.after.quoteVerification.endIndex !== null &&
                    change.after.sourceId !== null;
                  const isUnverified =
                    change.after.quoteVerification.status === "failed";

                  return (
                    <div
                      key={change.id}
                      className={`rounded-lg border p-3 ${
                        change.decision === "accepted"
                          ? "border-[var(--confirmed-border)] bg-[var(--confirmed-bg)]/40"
                          : change.decision === "rejected"
                          ? "border-[var(--border-default)] bg-[var(--bg-subtle)] opacity-70"
                          : change.isManualTarget
                          ? "border-dashed border-[var(--unclear-border)] bg-[var(--bg-canvas)]"
                          : "border-[var(--border-default)] bg-[var(--bg-canvas)]"
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded bg-[var(--bg-subtle)] px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-[var(--ink-primary)]">
                            {change.kind === "update" ? "Update" : "New item"}
                          </span>
                          <span className="text-xs font-medium text-[var(--ink-muted)]">
                            {CATEGORY_LABELS[change.after.category]}
                          </span>
                          <ItemStatusBadge status={change.after.status} />
                          {isUnverified && <UnverifiedQuoteBadge />}
                          {change.isManualTarget && <ManualEditBadge />}
                        </div>

                        {change.decision === "pending" ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                onItemDecision(batch.id, change.id, "accepted")
                              }
                              className="inline-flex items-center gap-1 rounded-md border border-[var(--confirmed-border)] bg-[var(--confirmed-bg)] px-2.5 py-1 text-xs font-semibold text-[var(--confirmed-ink)] hover:opacity-90"
                            >
                              <Check aria-hidden="true" className="size-3.5" />
                              <span>Accept</span>
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                onItemDecision(batch.id, change.id, "rejected")
                              }
                              className="inline-flex items-center gap-1 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--danger-bg)] hover:text-[var(--danger-ink)]"
                            >
                              <X aria-hidden="true" className="size-3.5" />
                              <span>Reject</span>
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs font-semibold capitalize text-[var(--ink-secondary)]">
                            {change.decision}
                          </span>
                        )}
                      </div>

                      <p className="mt-2 mb-2 text-xs text-[var(--ink-secondary)]">
                        {change.reason}
                      </p>

                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {change.before && (
                          <div className="rounded-md border border-[var(--border-default)] bg-[var(--bg-surface)] p-2.5 text-xs">
                            <div className="mb-1 flex items-center justify-between gap-2 font-semibold text-[var(--ink-muted)]">
                              <span>Before</span>
                              <ItemStatusBadge status={change.before.status} />
                            </div>
                            <p className="m-0 font-semibold text-[var(--ink-primary)]">
                              {change.before.title}
                            </p>
                            <p className="mt-0.5 mb-0 text-[var(--ink-secondary)]">
                              {change.before.value}
                            </p>
                          </div>
                        )}
                        <div
                          className={`rounded-md border border-[var(--border-default)] bg-[var(--bg-surface)] p-2.5 text-xs ${
                            change.before ? "" : "sm:col-span-2"
                          }`}
                        >
                          <div className="mb-1 flex items-center justify-between gap-2 font-semibold text-[var(--accent)]">
                            <span>Proposed ({batch.sourceLabel})</span>
                            {canHighlight && (
                              <button
                                type="button"
                                onClick={() =>
                                  onHighlight({
                                    sourceId: change.after.sourceId!,
                                    startIndex:
                                      change.after.quoteVerification.startIndex!,
                                    endIndex:
                                      change.after.quoteVerification.endIndex!,
                                    label: `${batch.sourceLabel}: ${change.after.title}`,
                                  })
                                }
                                className="inline-flex items-center gap-1 rounded border border-[var(--border-strong)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--ink-primary)] hover:bg-[var(--unclear-bg)]"
                              >
                                <Highlighter
                                  aria-hidden="true"
                                  className="size-3"
                                />
                                <span>Highlight</span>
                              </button>
                            )}
                          </div>
                          <p className="m-0 font-semibold text-[var(--ink-primary)]">
                            {change.after.title}
                          </p>
                          <p className="mt-0.5 mb-0 text-[var(--ink-primary)]">
                            {change.after.value}
                          </p>
                          {change.after.quote && (
                            <p className="mt-1.5 mb-0 border-l-2 border-[var(--border-strong)] pl-2 text-[var(--ink-secondary)]">
                              &ldquo;{change.after.quote}&rdquo;
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}

                {batch.questionChanges.map((qc) => (
                  <div
                    key={qc.id}
                    className={`rounded-lg border border-[var(--border-default)] p-3 text-xs ${
                      qc.decision === "accepted"
                        ? "bg-[var(--confirmed-bg)]/40"
                        : qc.decision === "rejected"
                        ? "bg-[var(--bg-subtle)] opacity-70"
                        : "bg-[var(--bg-canvas)]"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded bg-[var(--bg-subtle)] px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-[var(--ink-primary)]">
                          {qc.kind === "resolve"
                            ? "Mark question answered"
                            : "New question"}
                        </span>
                        {qc.priority && <PriorityBadge priority={qc.priority} />}
                        {qc.isManualTarget && <ManualEditBadge />}
                      </div>

                      {qc.decision === "pending" ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              onQuestionDecision(batch.id, qc.id, "accepted")
                            }
                            className="inline-flex items-center gap-1 rounded-md border border-[var(--confirmed-border)] bg-[var(--confirmed-bg)] px-2.5 py-1 text-xs font-semibold text-[var(--confirmed-ink)]"
                          >
                            <Check aria-hidden="true" className="size-3.5" />
                            <span>Accept</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onQuestionDecision(batch.id, qc.id, "rejected")
                            }
                            className="inline-flex items-center gap-1 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--ink-primary)]"
                          >
                            <X aria-hidden="true" className="size-3.5" />
                            <span>Reject</span>
                          </button>
                        </div>
                      ) : (
                        <span className="font-semibold capitalize text-[var(--ink-secondary)]">
                          {qc.decision}
                        </span>
                      )}
                    </div>
                    {qc.question && (
                      <p className="mt-2 mb-1 font-medium text-[var(--ink-primary)]">
                        {qc.question}
                      </p>
                    )}
                    <p className="m-0 text-[var(--ink-secondary)]">
                      {qc.reason}
                    </p>
                    {qc.quote && (
                      <p className="mt-1.5 mb-0 border-l-2 border-[var(--border-strong)] pl-2 text-[var(--ink-secondary)]">
                        {batch.sourceLabel}: &ldquo;{qc.quote}&rdquo;
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
