"use client";

import {
  CheckCircle2,
  CircleDashed,
  GitCompareArrows,
  HelpCircle,
  Info,
  OctagonAlert,
  PencilLine,
  ShieldAlert,
} from "lucide-react";
import type { ItemStatus, QuestionPriority } from "@/lib/types";
import { useLanguage } from "./LanguageProvider";

export function ItemStatusBadge({ status }: { status: ItemStatus }) {
  const { messages } = useLanguage();
  if (status === "confirmed") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-solid border-[var(--confirmed-border)]/70 bg-[var(--confirmed-bg)] px-2.5 py-0.5 text-xs font-medium text-[var(--confirmed-ink)]">
        <CheckCircle2 aria-hidden="true" className="size-3.5 shrink-0" />
        <span>{messages.confirmed}</span>
      </span>
    );
  }
  if (status === "unclear") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-dashed border-[var(--unclear-border)]/80 bg-[var(--unclear-bg)] px-2.5 py-0.5 text-xs font-medium text-[var(--unclear-ink)]">
        <HelpCircle aria-hidden="true" className="size-3.5 shrink-0" />
        <span>{messages.unclear}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-dotted border-[var(--missing-border)]/80 bg-[var(--missing-bg)] px-2.5 py-0.5 text-xs font-medium text-[var(--missing-ink)]">
      <CircleDashed aria-hidden="true" className="size-3.5 shrink-0" />
      <span>{messages.missing}</span>
    </span>
  );
}

export function UnverifiedQuoteBadge() {
  const { messages } = useLanguage();
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-dashed border-[var(--danger-border)]/80 bg-[var(--danger-bg)] px-2.5 py-0.5 text-xs font-medium text-[var(--danger-ink)]">
      <ShieldAlert aria-hidden="true" className="size-3.5 shrink-0" />
      <span>{messages.unverifiedQuote}</span>
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: QuestionPriority }) {
  const { messages } = useLanguage();
  if (priority === "blocking") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-solid border-[var(--danger-border)]/75 bg-[var(--danger-bg)] px-2.5 py-0.5 text-xs font-medium text-[var(--danger-ink)]">
        <OctagonAlert aria-hidden="true" className="size-3.5 shrink-0" />
        <span>{messages.blocking}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-solid border-[var(--missing-border)]/65 bg-[var(--missing-bg)] px-2.5 py-0.5 text-xs font-medium text-[var(--missing-ink)]">
      <Info aria-hidden="true" className="size-3.5 shrink-0" />
      <span>{messages.nonBlocking}</span>
    </span>
  );
}

export function ManualEditBadge() {
  const { messages } = useLanguage();
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-solid border-[var(--border-strong)] bg-[var(--bg-subtle)] px-2 py-0.5 text-xs font-medium text-[var(--ink-primary)]">
      <PencilLine aria-hidden="true" className="size-3 shrink-0" />
      <span>{messages.manuallyEdited}</span>
    </span>
  );
}

export function ConflictBadge() {
  const { messages } = useLanguage();
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-double border-[var(--danger-border)] bg-[var(--danger-bg)] px-2.5 py-0.5 text-xs font-semibold text-[var(--danger-ink)]">
      <GitCompareArrows aria-hidden="true" className="size-3.5 shrink-0" />
      <span>{messages.conflict}</span>
    </span>
  );
}
