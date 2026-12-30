"use client";

import { ShieldCheck } from "lucide-react";
import { useLanguage } from "./LanguageProvider";

interface PrivacyNoticeProps {
  compact?: boolean;
  id?: string;
}

export function PrivacyNotice({ compact = false, id }: PrivacyNoticeProps) {
  const { messages } = useLanguage();
  return (
    <div
      id={id}
      role="note"
      className={`flex items-start gap-2 text-[var(--ink-muted)] ${
        compact
          ? "text-xs"
          : "rounded-xl border border-[var(--border-default)] bg-[var(--bg-subtle)]/70 px-4 py-3 text-sm"
      }`}
    >
      <ShieldCheck
        aria-hidden="true"
        className="mt-0.5 size-3.5 shrink-0 text-[var(--ink-secondary)]"
      />
      <p className="m-0 leading-relaxed">
        <strong className="font-semibold text-[var(--ink-secondary)]">
          {messages.privacyTitle}
        </strong>{" "}
        {messages.privacyBody}
      </p>
    </div>
  );
}
