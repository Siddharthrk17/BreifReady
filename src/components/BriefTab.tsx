"use client";

import { Plus, RotateCcw } from "lucide-react";
import {
  formatBriefAsMarkdown,
  getDeliverablesChecklist,
} from "@/lib/brief-builder";
import {
  BRIEF_SECTION_LABELS,
  type BriefDraft,
  type BriefItem,
  type BriefSectionKey,
} from "@/lib/types";
import { CopyButton } from "./CopyButton";
import { ItemStatusBadge, ManualEditBadge } from "./StatusBadge";

interface BriefTabProps {
  brief: BriefDraft;
  items: BriefItem[];
  onUpdateSection: (key: BriefSectionKey, value: string) => void;
  onResetSection: (key: BriefSectionKey) => void;
  onToggleChecklist: (itemId: string) => void;
  onAddDeliverable: () => void;
}

const SECTION_ORDER: BriefSectionKey[] = [
  "projectOverview",
  "deliverables",
  "pages",
  "features",
  "content",
  "constraints",
  "deadline",
  "responsibilities",
  "definitionOfDone",
];

export function BriefTab({
  brief,
  items,
  onUpdateSection,
  onResetSection,
  onToggleChecklist,
  onAddDeliverable,
}: BriefTabProps) {
  const checklist = getDeliverablesChecklist(items);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-default)] bg-[var(--bg-subtle)]/75 px-4 py-3">
        <p className="m-0 text-xs leading-relaxed text-[var(--ink-secondary)]">
          Only <strong className="text-[var(--ink-primary)]">Confirmed</strong>{" "}
          items appear as facts below. Unclear and missing items read{" "}
          <strong className="text-[var(--ink-primary)]">
            &ldquo;To be confirmed&rdquo;
          </strong>
          . You can edit any section directly.
        </p>
        <CopyButton
          label="Copy brief"
          getText={() => formatBriefAsMarkdown(brief, items)}
        />
      </div>

      <section
        aria-labelledby="deliverables-checklist-heading"
        className="card-surface flex flex-col gap-3 rounded-2xl p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3
              id="deliverables-checklist-heading"
              className="m-0 text-sm font-semibold text-[var(--ink-primary)]"
            >
              Deliverables checklist
            </h3>
            <p className="m-0 text-xs text-[var(--ink-muted)]">
              Track agreed outputs. Non-confirmed entries stay marked &ldquo;To be
              confirmed&rdquo;.
            </p>
          </div>
          <button
            type="button"
            onClick={onAddDeliverable}
            className="btn-secondary inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium"
          >
            <Plus aria-hidden="true" className="size-3.5" />
            <span>Add deliverable</span>
          </button>
        </div>

        {checklist.length === 0 ? (
          <p className="m-0 rounded-md border border-dotted border-[var(--missing-border)] bg-[var(--missing-bg)] px-3 py-2 text-xs text-[var(--missing-ink)]">
            To be confirmed — no deliverables have been extracted yet.
          </p>
        ) : (
          <div className="flex flex-col gap-2">
            {checklist.map((item) => {
              const checkId = `checklist-${item.id}`;
              return (
                <div
                  key={item.id}
                  className="flex items-start gap-2.5 rounded-md border border-[var(--border-default)] bg-[var(--bg-canvas)] px-3 py-2"
                >
                  <input
                    id={checkId}
                    type="checkbox"
                    checked={item.checklistDone}
                    onChange={() => onToggleChecklist(item.id)}
                    className="mt-1 size-4 shrink-0 accent-[var(--accent)]"
                  />
                  <label
                    htmlFor={checkId}
                    className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-2 text-sm text-[var(--ink-primary)]"
                  >
                    <span
                      className={
                        item.checklistDone
                          ? "line-through opacity-65"
                          : undefined
                      }
                    >
                      <strong className="font-semibold">{item.title}:</strong>{" "}
                      {item.status === "confirmed"
                        ? item.value
                        : "To be confirmed"}
                    </span>
                    <ItemStatusBadge status={item.status} />
                  </label>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <div className="flex flex-col gap-4">
        {SECTION_ORDER.map((key) => {
          const isManual = brief.manuallyEditedKeys.includes(key);
          const inputId = `brief-section-${key}`;
          const lines = Math.max(
            2,
            Math.min(10, brief.sections[key].split("\n").length + 1)
          );

          return (
            <div
              key={key}
              className="card-surface flex flex-col gap-2 rounded-2xl p-4 sm:p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <label
                    htmlFor={inputId}
                    className="text-sm font-semibold text-[var(--ink-primary)]"
                  >
                    {BRIEF_SECTION_LABELS[key]}
                  </label>
                  {isManual && <ManualEditBadge />}
                </div>
                {isManual && (
                  <button
                    type="button"
                    onClick={() => onResetSection(key)}
                    className="inline-flex items-center gap-1 rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2 py-0.5 text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]"
                  >
                    <RotateCcw aria-hidden="true" className="size-3" />
                    <span>Sync from items</span>
                  </button>
                )}
              </div>
              <textarea
                id={inputId}
                rows={lines}
                value={brief.sections[key]}
                onChange={(e) => onUpdateSection(key, e.target.value)}
                className="input-surface w-full resize-y rounded-lg px-3.5 py-2.5 text-sm leading-relaxed"
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
