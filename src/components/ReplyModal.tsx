"use client";

import { AlertCircle, Loader2, MessageSquarePlus, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { INPUT_LIMITS } from "@/lib/types";
import { PrivacyNotice } from "./PrivacyNotice";

interface ReplyModalProps {
  open: boolean;
  nextReplyNumber: number;
  isSubmitting: boolean;
  error: string | null;
  onClose: () => void;
  onSubmit: (replyText: string) => void;
}

export function ReplyModal({
  open,
  nextReplyNumber,
  isSubmitting,
  error,
  onClose,
  onSubmit,
}: ReplyModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [text, setText] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
      setText("");
      setLocalError(null);
    }
  }, [open]);

  const displayError = localError ?? error;
  const tooLong = text.length > INPUT_LIMITS.MAX_CHARS;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = text.trim();
    if (trimmed.length < INPUT_LIMITS.REPLY_MIN_CHARS) {
      setLocalError(
        `Paste at least ${INPUT_LIMITS.REPLY_MIN_CHARS} characters of the client's reply.`
      );
      return;
    }
    if (text.length > INPUT_LIMITS.MAX_CHARS) {
      setLocalError(
        `Reply is too long (maximum ${INPUT_LIMITS.MAX_CHARS.toLocaleString()} characters).`
      );
      return;
    }
    setLocalError(null);
    onSubmit(trimmed);
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="reply-modal-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!isSubmitting) onClose();
      }}
      className="card-surface m-auto w-[min(94dvw,40rem)] rounded-2xl p-5 text-[var(--ink-primary)] sm:p-6"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <MessageSquarePlus
            aria-hidden="true"
            className="size-5 text-[var(--accent-indigo)]"
          />
          <h2 id="reply-modal-title" className="m-0 text-base font-semibold">
            Paste client reply #{nextReplyNumber}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          disabled={isSubmitting}
          aria-label="Close reply dialog"
          className="inline-flex items-center justify-center rounded-md border border-transparent p-1 text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)] disabled:opacity-50"
        >
          <X aria-hidden="true" className="size-4" />
        </button>
      </div>

      <p className="mt-2 mb-3 text-xs text-[var(--ink-secondary)]">
        BriefReady will propose updates with exact quotes attributed to{" "}
        <strong>Client reply #{nextReplyNumber}</strong>. Nothing is overwritten
        until you accept each change.
      </p>

      <PrivacyNotice compact id="reply-privacy-note" />

      <form onSubmit={handleSubmit} noValidate className="mt-4 flex flex-col gap-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <label
            htmlFor="client-reply-textarea"
            className="text-sm font-semibold text-[var(--ink-primary)]"
          >
            Client&apos;s reply text
          </label>
          <span
            id="reply-char-count"
            className={`text-xs tabular-nums ${
              tooLong
                ? "font-semibold text-[var(--danger-ink)]"
                : "text-[var(--ink-muted)]"
            }`}
          >
            {text.length.toLocaleString()} /{" "}
            {INPUT_LIMITS.MAX_CHARS.toLocaleString()}
          </span>
        </div>

        <textarea
          id="client-reply-textarea"
          rows={8}
          value={text}
          disabled={isSubmitting}
          onChange={(e) => {
            setText(e.target.value);
            if (localError) setLocalError(null);
          }}
          aria-invalid={displayError ? "true" : undefined}
          aria-describedby="reply-privacy-note reply-char-count"
          placeholder="Example: Thanks for the questions! Target launch is actually 22 June now, and we'll supply all copy by 10 May."
          className="input-surface w-full resize-y rounded-xl px-3.5 py-3 text-sm leading-relaxed placeholder:text-[var(--ink-muted)] disabled:opacity-60"
        />

        {displayError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-[var(--danger-border)] bg-[var(--danger-bg)] px-3 py-2 text-xs text-[var(--danger-ink)]"
          >
            <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <span>{displayError}</span>
          </div>
        )}

        <div className="flex flex-wrap justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="btn-secondary rounded-lg px-3.5 py-2 text-sm font-medium disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium disabled:opacity-70"
          >
            {isSubmitting ? (
              <>
                <Loader2 aria-hidden="true" className="size-4 animate-spin" />
                <span>Checking reply…</span>
              </>
            ) : (
              <span>Review proposed changes</span>
            )}
          </button>
        </div>
      </form>
    </dialog>
  );
}
