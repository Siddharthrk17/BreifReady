"use client";

import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import {
  formatQuestionsAsText,
  sortQuestionsByPriority,
} from "@/lib/brief-builder";
import {
  PRIORITY_LABELS,
  QUESTION_PRIORITIES,
  type ClientQuestion,
  type QuestionPriority,
} from "@/lib/types";
import { CopyButton } from "./CopyButton";
import { ManualEditBadge, PriorityBadge } from "./StatusBadge";

interface QuestionsTabProps {
  questions: ClientQuestion[];
  onUpdateQuestion: (id: string, patch: Partial<ClientQuestion>) => void;
  onAddQuestion: () => void;
  onDeleteQuestion: (id: string) => void;
}

export function QuestionsTab({
  questions,
  onUpdateQuestion,
  onAddQuestion,
  onDeleteQuestion,
}: QuestionsTabProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const sorted = sortQuestionsByPriority(questions);
  const blockingCount = sorted.filter(
    (q) => !q.resolved && q.priority === "blocking"
  ).length;
  const openCount = sorted.filter((q) => !q.resolved).length;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-default)] bg-[var(--bg-subtle)]/75 px-4 py-3">
        <p className="m-0 text-xs text-[var(--ink-secondary)]">
          <strong className="text-[var(--ink-primary)]">
            {openCount} open
          </strong>{" "}
          ({blockingCount} blocking) — prioritised so you get key decisions
          before quoting or building.
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onAddQuestion}
            className="btn-secondary inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm font-medium"
          >
            <Plus aria-hidden="true" className="size-4" />
            <span>Add question</span>
          </button>
          <CopyButton
            label="Copy questions"
            getText={() => formatQuestionsAsText(questions)}
          />
        </div>
      </div>

      {sorted.length === 0 ? (
        <p className="m-0 rounded-xl border border-dotted border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-6 text-center text-sm text-[var(--ink-secondary)]">
          No client questions yet. Add one above if something needs clarifying.
        </p>
      ) : (
        <ol className="m-0 flex list-none flex-col gap-3 p-0">
          {sorted.map((q) => {
            const isEditing = editingId === q.id;
            const resolvedId = `q-resolved-${q.id}`;

            return (
              <li
                key={q.id}
                className={`card-interactive rounded-xl p-4 ${
                  q.resolved ? "opacity-65" : ""
                }`}
              >
                {isEditing ? (
                  <div className="flex flex-col gap-3">
                    <div className="flex flex-col gap-1">
                      <label
                        htmlFor={`q-text-${q.id}`}
                        className="text-xs font-semibold text-[var(--ink-secondary)]"
                      >
                        Question
                      </label>
                      <textarea
                        id={`q-text-${q.id}`}
                        rows={2}
                        value={q.question}
                        onChange={(e) =>
                          onUpdateQuestion(q.id, { question: e.target.value })
                        }
                        className="rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-sm text-[var(--ink-primary)]"
                      />
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div className="flex flex-col gap-1">
                        <label
                          htmlFor={`q-priority-${q.id}`}
                          className="text-xs font-semibold text-[var(--ink-secondary)]"
                        >
                          Priority
                        </label>
                        <select
                          id={`q-priority-${q.id}`}
                          value={q.priority}
                          onChange={(e) =>
                            onUpdateQuestion(q.id, {
                              priority: e.target.value as QuestionPriority,
                            })
                          }
                          className="rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-2 py-1.5 text-sm text-[var(--ink-primary)]"
                        >
                          {QUESTION_PRIORITIES.map((p) => (
                            <option key={p} value={p}>
                              {PRIORITY_LABELS[p]}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="flex flex-col gap-1 sm:col-span-2">
                        <label
                          htmlFor={`q-reason-${q.id}`}
                          className="text-xs font-semibold text-[var(--ink-secondary)]"
                        >
                          One-line reason
                        </label>
                        <input
                          id={`q-reason-${q.id}`}
                          type="text"
                          value={q.reason}
                          onChange={(e) =>
                            onUpdateQuestion(q.id, { reason: e.target.value })
                          }
                          className="rounded-md border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-sm text-[var(--ink-primary)]"
                        />
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(null);
                          onDeleteQuestion(q.id);
                        }}
                        className="inline-flex items-center gap-1 rounded-md border border-[var(--danger-border)] bg-[var(--danger-bg)] px-2.5 py-1.5 text-xs font-semibold text-[var(--danger-ink)] hover:opacity-90"
                      >
                        <Trash2 aria-hidden="true" className="size-3.5" />
                        <span>Delete</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="btn-primary rounded-lg px-3.5 py-1.5 text-xs font-medium"
                      >
                        Done editing
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-2">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <PriorityBadge priority={q.priority} />
                        {q.resolved && (
                          <span className="rounded-full border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-2 py-0.5 text-xs font-medium text-[var(--ink-secondary)]">
                            Answered / resolved
                          </span>
                        )}
                        {q.manuallyEdited && <ManualEditBadge />}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setEditingId(q.id)}
                          aria-label={`Edit question: ${q.question}`}
                          className="rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteQuestion(q.id)}
                          aria-label={`Delete question: ${q.question}`}
                          className="inline-flex items-center justify-center rounded border border-transparent p-1 text-[var(--ink-muted)] hover:border-[var(--danger-border)] hover:bg-[var(--danger-bg)] hover:text-[var(--danger-ink)]"
                        >
                          <Trash2 aria-hidden="true" className="size-3.5" />
                        </button>
                      </div>
                    </div>

                    <p
                      className={`m-0 text-sm font-medium text-[var(--ink-primary)] ${
                        q.resolved ? "line-through" : ""
                      }`}
                    >
                      {q.question}
                    </p>
                    <p className="m-0 text-xs text-[var(--ink-secondary)]">
                      Reason: {q.reason}
                    </p>

                    <div className="flex items-center gap-2 pt-1">
                      <input
                        id={resolvedId}
                        type="checkbox"
                        checked={q.resolved}
                        onChange={(e) =>
                          onUpdateQuestion(q.id, { resolved: e.target.checked })
                        }
                        className="size-4 accent-[var(--accent)]"
                      />
                      <label
                        htmlFor={resolvedId}
                        className="text-xs text-[var(--ink-secondary)]"
                      >
                        Mark as answered
                      </label>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
