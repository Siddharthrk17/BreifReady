"use client";

import { useEffect, useRef } from "react";
import { Trash2 } from "lucide-react";
import { useLanguage } from "./LanguageProvider";

interface ClearDataDialogProps {
  open: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ClearDataDialog({
  open,
  onCancel,
  onConfirm,
}: ClearDataDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { messages } = useLanguage();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="clear-data-title"
      aria-describedby="clear-data-desc"
      onCancel={(e) => {
        e.preventDefault();
        onCancel();
      }}
      className="card-surface m-auto w-[min(92dvw,26rem)] rounded-2xl p-6 text-[var(--ink-primary)]"
    >
      <div className="flex items-start gap-3">
        <span className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-[var(--danger-border)] bg-[var(--danger-bg)] text-[var(--danger-ink)]">
          <Trash2 aria-hidden="true" className="size-4" />
        </span>
        <div className="min-w-0">
          <h2 id="clear-data-title" className="m-0 text-base font-semibold">
            {messages.clearDialogTitle}
          </h2>
          <p
            id="clear-data-desc"
            className="mt-1.5 mb-0 text-sm text-[var(--ink-secondary)]"
          >
            {messages.clearDialogDesc}
          </p>
        </div>
      </div>
      <div className="mt-6 flex flex-wrap justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="btn-secondary rounded-lg px-3.5 py-2 text-sm font-medium"
        >
          {messages.cancel}
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className="rounded-lg border border-[var(--danger-border)] bg-[var(--danger-border)] px-3.5 py-2 text-sm font-medium text-white hover:opacity-90"
        >
          {messages.clearData}
        </button>
      </div>
    </dialog>
  );
}
