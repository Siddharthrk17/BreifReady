"use client";

import { Highlighter, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import {
  BRIEF_CATEGORIES,
  CATEGORY_DESCRIPTIONS,
  CATEGORY_LABELS,
  ITEM_STATUSES,
  STATUS_LABELS,
  type BriefCategory,
  type BriefItem,
  type ItemStatus,
  type SourceDocument,
} from "@/lib/types";
import type { SourceHighlight } from "./SourcePane";
import {
  ConflictBadge,
  ItemStatusBadge,
  ManualEditBadge,
  UnverifiedQuoteBadge,
} from "./StatusBadge";

interface ItemsTabProps {
  items: BriefItem[];
  sources: SourceDocument[];
  conflictItemIds: Set<string>;
  activeHighlight: SourceHighlight | null;
  statusFilter?: StatusFilter;
  onStatusFilterChange?: (filter: StatusFilter) => void;
  onHighlight: (highlight: SourceHighlight) => void;
  onUpdateItem: (id: string, patch: Partial<BriefItem>) => void;
  onAddItem: (category: BriefCategory) => void;
  onDeleteItem: (id: string) => void;
}

type StatusFilter = "all" | ItemStatus | "unverified" | "conflicts";

export function ItemsTab({
  items,
  sources,
  conflictItemIds,
  activeHighlight,
  statusFilter: controlledFilter,
  onStatusFilterChange,
  onHighlight,
  onUpdateItem,
  onAddItem,
  onDeleteItem,
}: ItemsTabProps) {
  const [internalFilter, setInternalFilter] = useState<StatusFilter>("all");
  const statusFilter = controlledFilter ?? internalFilter;
  const setStatusFilter = onStatusFilterChange ?? setInternalFilter;
  const [editingId, setEditingId] = useState<string | null>(null);

  const counts = {
    all: items.length,
    confirmed: items.filter((i) => i.status === "confirmed").length,
    unclear: items.filter((i) => i.status === "unclear").length,
    missing: items.filter((i) => i.status === "missing").length,
    unverified: items.filter((i) => i.quoteVerification.status === "failed")
      .length,
    conflicts: items.filter((i) => conflictItemIds.has(i.id)).length,
  };

  const filteredItems = items.filter((item) => {
    if (statusFilter === "all") return true;
    if (statusFilter === "unverified") {
      return item.quoteVerification.status === "failed";
    }
    if (statusFilter === "conflicts") {
      return conflictItemIds.has(item.id);
    }
    return item.status === statusFilter;
  });

  const filters: { id: StatusFilter; label: string }[] = [
    { id: "all", label: "All" },
    ...ITEM_STATUSES.map((st) => ({ id: st, label: STATUS_LABELS[st] })),
    { id: "unverified", label: "Quote unverified" },
    { id: "conflicts", label: "Conflicts" },
  ];

  function triggerHighlight(item: BriefItem) {
    if (
      item.quoteVerification.status !== "verified" ||
      item.quoteVerification.startIndex === null ||
      item.quoteVerification.endIndex === null ||
      !item.sourceId
    ) {
      return;
    }
    onHighlight({
      sourceId: item.sourceId,
      startIndex: item.quoteVerification.startIndex,
      endIndex: item.quoteVerification.endIndex,
      label: item.title,
    });
  }

  return (
    <div className="flex flex-col gap-5">
      <div
        role="group"
        aria-label="Filter items by status"
        className="flex flex-wrap items-center gap-2"
      >
        {filters.map((filter) => {
          const active = statusFilter === filter.id;
          return (
            <button
              key={filter.id}
              type="button"
              aria-pressed={active}
              onClick={() => setStatusFilter(filter.id)}
              className={`rounded-full border px-3 py-1 text-xs font-medium ${
                active
                  ? "btn-primary border-transparent"
                  : "border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)]"
              }`}
            >
              {filter.label} ({counts[filter.id]})
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-6">
        {BRIEF_CATEGORIES.map((category) => {
          const categoryItems = filteredItems.filter(
            (item) => item.category === category
          );

          return (
            <section
              key={category}
              aria-labelledby={`cat-heading-${category}`}
              className="flex flex-col gap-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-default)] pb-2">
                <div>
                  <h3
                    id={`cat-heading-${category}`}
                    className="m-0 text-sm font-semibold text-[var(--ink-primary)]"
                  >
                    {CATEGORY_LABELS[category]}
                  </h3>
                  <p className="m-0 text-xs text-[var(--ink-muted)]">
                    {CATEGORY_DESCRIPTIONS[category]}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onAddItem(category);
                    setStatusFilter("all");
                  }}
                  className="btn-secondary inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium"
                >
                  <Plus aria-hidden="true" className="size-3.5" />
                  <span>Add item</span>
                </button>
              </div>

              {categoryItems.length === 0 ? (
                <p className="m-0 rounded-lg border border-dotted border-[var(--border-strong)] bg-[var(--bg-subtle)] px-3.5 py-2.5 text-xs text-[var(--ink-secondary)]">
                  {statusFilter === "all"
                    ? "No items listed yet — To be confirmed."
                    : `No items matching "${filters.find((f) => f.id === statusFilter)?.label}" in this category.`}
                </p>
              ) : (
                <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
                  {categoryItems.map((item) => {
                    const isEditing = editingId === item.id;
                    const isUnverified =
                      item.quoteVerification.status === "failed";
                    const canHighlight =
                      item.quoteVerification.status === "verified" &&
                      item.quoteVerification.startIndex !== null &&
                      item.sourceId !== null;
                    const isHighlighted =
                      canHighlight &&
                      activeHighlight?.sourceId === item.sourceId &&
                      activeHighlight.startIndex ===
                        item.quoteVerification.startIndex &&
                      activeHighlight.endIndex ===
                        item.quoteVerification.endIndex;

                    const borderClass = isHighlighted
                      ? "border-solid border-[var(--highlight-border)] ring-2 ring-[var(--highlight-bg)]"
                      : isUnverified
                      ? "border-dashed border-[var(--danger-border)]"
                      : item.status === "confirmed"
                      ? "border-solid border-[var(--border-default)]"
                      : item.status === "unclear"
                      ? "border-dashed border-[var(--unclear-border)]"
                      : "border-dotted border-[var(--missing-border)]";

                    return (
                      <li
                        key={item.id}
                        className={`card-interactive rounded-xl border ${borderClass} p-4`}
                      >
                        {isEditing ? (
                          <ItemEditor
                            item={item}
                            sources={sources}
                            onChange={(patch) => onUpdateItem(item.id, patch)}
                            onDone={() => setEditingId(null)}
                            onDelete={() => {
                              setEditingId(null);
                              onDeleteItem(item.id);
                            }}
                          />
                        ) : (
                          <div className="flex flex-col gap-2">
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-sm font-semibold text-[var(--ink-primary)]">
                                  {item.title}
                                </span>
                                <ItemStatusBadge status={item.status} />
                                {conflictItemIds.has(item.id) && (
                                  <ConflictBadge />
                                )}
                                {isUnverified && <UnverifiedQuoteBadge />}
                                {item.manuallyEdited && <ManualEditBadge />}
                              </div>
                              <div className="flex items-center gap-1.5">
                                {canHighlight && (
                                  <button
                                    type="button"
                                    onClick={() => triggerHighlight(item)}
                                    aria-label={`Highlight quote for ${item.title} in source`}
                                    className="inline-flex items-center gap-1 rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2 py-1 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--unclear-bg)]"
                                  >
                                    <Highlighter
                                      aria-hidden="true"
                                      className="size-3.5"
                                    />
                                    <span>Highlight</span>
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => setEditingId(item.id)}
                                  aria-label={`Edit ${item.title}`}
                                  className="rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onDeleteItem(item.id)}
                                  aria-label={`Delete ${item.title}`}
                                  className="inline-flex items-center justify-center rounded border border-transparent p-1 text-[var(--ink-muted)] hover:border-[var(--danger-border)] hover:bg-[var(--danger-bg)] hover:text-[var(--danger-ink)]"
                                >
                                  <Trash2 aria-hidden="true" className="size-3.5" />
                                </button>
                              </div>
                            </div>

                            <p className="m-0 text-sm text-[var(--ink-primary)]">
                              {item.value}
                            </p>

                            {item.quote &&
                              (canHighlight ? (
                                <button
                                  type="button"
                                  onClick={() => triggerHighlight(item)}
                                  className="m-0 w-full cursor-pointer rounded-md border-0 border-l-2 border-solid border-[var(--border-strong)] bg-[var(--bg-subtle)] px-3 py-2 text-left text-xs text-[var(--ink-secondary)] transition-colors hover:border-[var(--highlight-border)] hover:bg-[var(--unclear-bg)]"
                                >
                                  <span className="font-semibold text-[var(--ink-primary)]">
                                    {item.sourceLabel ?? "Original request"}:
                                  </span>{" "}
                                  &ldquo;{item.quote}&rdquo;
                                </button>
                              ) : (
                                <blockquote className="m-0 rounded-md border-l-2 border-dashed border-[var(--danger-border)] bg-[var(--danger-bg)] px-3 py-2 text-xs text-[var(--danger-ink)]">
                                  <span className="font-semibold">
                                    {item.sourceLabel ?? "Original request"}{" "}
                                    (unverified):
                                  </span>{" "}
                                  &ldquo;{item.quote}&rdquo;
                                  {item.quoteVerification.reason && (
                                    <span className="mt-1 block text-[var(--danger-ink)]">
                                      {item.quoteVerification.reason}
                                    </span>
                                  )}
                                </blockquote>
                              ))}

                            {!item.quote && isUnverified && (
                              <p className="m-0 rounded-md border border-dashed border-[var(--danger-border)] bg-[var(--danger-bg)] px-3 py-2 text-xs text-[var(--danger-ink)]">
                                {item.quoteVerification.reason ??
                                  "Quote missing — downgraded to Unclear for review."}
                              </p>
                            )}

                            {item.note && (
                              <p className="m-0 text-xs text-[var(--ink-muted)]">
                                Note: {item.note}
                              </p>
                            )}
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}

function ItemEditor({
  item,
  sources,
  onChange,
  onDone,
  onDelete,
}: {
  item: BriefItem;
  sources: SourceDocument[];
  onChange: (patch: Partial<BriefItem>) => void;
  onDone: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-1">
          <label
            htmlFor={`item-title-${item.id}`}
            className="text-xs font-semibold text-[var(--ink-secondary)]"
          >
            Title
          </label>
          <input
            id={`item-title-${item.id}`}
            type="text"
            value={item.title}
            onChange={(e) => onChange({ title: e.target.value })}
            className="rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-sm text-[var(--ink-primary)]"
          />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="flex flex-col gap-1">
            <label
              htmlFor={`item-category-${item.id}`}
              className="text-xs font-semibold text-[var(--ink-secondary)]"
            >
              Category
            </label>
            <select
              id={`item-category-${item.id}`}
              value={item.category}
              onChange={(e) =>
                onChange({ category: e.target.value as BriefCategory })
              }
              className="rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-2 py-1.5 text-sm text-[var(--ink-primary)]"
            >
              {BRIEF_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {CATEGORY_LABELS[cat]}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1">
            <label
              htmlFor={`item-status-${item.id}`}
              className="text-xs font-semibold text-[var(--ink-secondary)]"
            >
              Label
            </label>
            <select
              id={`item-status-${item.id}`}
              value={item.status}
              onChange={(e) => {
                const nextStatus = e.target.value as ItemStatus;
                onChange({
                  status: nextStatus,
                  quote: nextStatus === "missing" ? null : item.quote,
                  sourceId:
                    nextStatus === "missing"
                      ? null
                      : item.sourceId ?? sources[0]?.id ?? "request",
                  sourceLabel:
                    nextStatus === "missing"
                      ? null
                      : item.sourceLabel ??
                        sources[0]?.label ??
                        "Original request",
                });
              }}
              className="rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-2 py-1.5 text-sm text-[var(--ink-primary)]"
            >
              {ITEM_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {STATUS_LABELS[st]}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <label
          htmlFor={`item-value-${item.id}`}
          className="text-xs font-semibold text-[var(--ink-secondary)]"
        >
          Details
        </label>
        <textarea
          id={`item-value-${item.id}`}
          rows={2}
          value={item.value}
          onChange={(e) => onChange({ value: e.target.value })}
          className="rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-sm text-[var(--ink-primary)]"
        />
      </div>

      {item.status !== "missing" && (
        <div className="flex flex-col gap-2">
          {sources.length > 1 && (
            <div className="flex flex-col gap-1">
              <label
                htmlFor={`item-source-${item.id}`}
                className="text-xs font-semibold text-[var(--ink-secondary)]"
              >
                Source document
              </label>
              <select
                id={`item-source-${item.id}`}
                value={item.sourceId ?? sources[0]?.id ?? "request"}
                onChange={(e) => {
                  const chosen = sources.find((s) => s.id === e.target.value);
                  onChange({
                    sourceId: e.target.value,
                    sourceLabel: chosen?.label ?? e.target.value,
                  });
                }}
                className="rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-2 py-1.5 text-xs text-[var(--ink-primary)]"
              >
                {sources.map((src) => (
                  <option key={src.id} value={src.id}>
                    {src.label}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div className="flex flex-col gap-1">
            <label
              htmlFor={`item-quote-${item.id}`}
              className="text-xs font-semibold text-[var(--ink-secondary)]"
            >
              Exact source quote (verified automatically; failed quotes revert
              to Unclear)
            </label>
            <textarea
              id={`item-quote-${item.id}`}
              rows={2}
              value={item.quote ?? ""}
              onChange={(e) =>
                onChange({
                  quote: e.target.value.length > 0 ? e.target.value : null,
                })
              }
              className="rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs text-[var(--ink-primary)]"
            />
          </div>
          {item.quoteVerification.status === "failed" && (
            <p className="m-0 text-xs text-[var(--danger-ink)]">
              Verification failed: {item.quoteVerification.reason}
            </p>
          )}
        </div>
      )}

      <div className="flex flex-col gap-1">
        <label
          htmlFor={`item-note-${item.id}`}
          className="text-xs font-semibold text-[var(--ink-secondary)]"
        >
          Review note (optional)
        </label>
        <input
          id={`item-note-${item.id}`}
          type="text"
          value={item.note ?? ""}
          onChange={(e) =>
            onChange({ note: e.target.value.length > 0 ? e.target.value : null })
          }
          className="rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs text-[var(--ink-primary)]"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <button
          type="button"
          onClick={onDelete}
          className="inline-flex items-center gap-1 rounded-md border border-[var(--danger-border)] bg-[var(--danger-bg)] px-2.5 py-1.5 text-xs font-semibold text-[var(--danger-ink)] hover:opacity-90"
        >
          <Trash2 aria-hidden="true" className="size-3.5" />
          <span>Delete</span>
        </button>
        <button
          type="button"
          onClick={onDone}
          className="btn-primary rounded-lg px-3.5 py-1.5 text-xs font-medium"
        >
          Done editing
        </button>
      </div>
    </div>
  );
}
