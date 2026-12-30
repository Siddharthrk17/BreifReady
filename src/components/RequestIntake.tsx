"use client";

import { AlertCircle, ArrowRight, Check, FileText, Loader2 } from "lucide-react";
import { useState } from "react";
import { SAMPLE_REQUESTS, type SampleRequest } from "@/lib/samples";
import { INPUT_LIMITS } from "@/lib/types";
import { useLanguage } from "./LanguageProvider";
import { PrivacyNotice } from "./PrivacyNotice";

interface RequestIntakeProps {
  initialText?: string;
  isLoading: boolean;
  error: string | null;
  onSubmit: (text: string) => void;
  onRetry?: () => void;
}

export function RequestIntake({
  initialText = "",
  isLoading,
  error,
  onSubmit,
  onRetry,
}: RequestIntakeProps) {
  const [text, setText] = useState(initialText);
  const [localError, setLocalError] = useState<string | null>(null);
  const [selectedSampleId, setSelectedSampleId] = useState<string | null>(null);
  const { messages } = useLanguage();

  const trimmedLength = text.trim().length;
  const tooLong = text.length > INPUT_LIMITS.MAX_CHARS;
  const ready = trimmedLength >= INPUT_LIMITS.MIN_CHARS && !tooLong;
  const fillPercent = Math.min(
    100,
    Math.round((text.length / INPUT_LIMITS.MAX_CHARS) * 100)
  );
  const displayError = localError ?? error;

  function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = text.trim();
    if (trimmed.length === 0) {
      setLocalError("Please paste a client project request before analyzing.");
      return;
    }
    if (trimmed.length < INPUT_LIMITS.MIN_CHARS) {
      setLocalError(
        `That input is very short (${trimmed.length} characters). Paste at least ${INPUT_LIMITS.MIN_CHARS} characters so BriefReady can extract real requirements.`
      );
      return;
    }
    if (text.length > INPUT_LIMITS.MAX_CHARS) {
      setLocalError(
        `Please shorten the text to ${INPUT_LIMITS.MAX_CHARS.toLocaleString()} characters or fewer.`
      );
      return;
    }
    setLocalError(null);
    onSubmit(trimmed);
  }

  function handleLoadSample(sample: SampleRequest) {
    setText(sample.text);
    setSelectedSampleId(sample.id);
    setLocalError(null);
  }

  return (
    <div className="ambient-aura mx-auto flex w-full max-w-4xl flex-col gap-8 px-4 py-10 sm:px-6 sm:py-16">
      <section
        aria-labelledby="intake-heading"
        className="flex flex-col items-start gap-4 sm:items-center sm:text-center"
      >
        <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border-default)] bg-[var(--bg-surface)]/90 px-3 py-1 text-xs font-medium text-[var(--ink-secondary)] shadow-[var(--shadow-xs)]">
          <span
            aria-hidden="true"
            className="size-1.5 rounded-full bg-[var(--accent-indigo)]"
          />
          <span>{messages.intakeEyebrow}</span>
        </span>
        <h1
          id="intake-heading"
          className="m-0 max-w-3xl text-balance text-3xl font-semibold leading-[1.15] tracking-[-0.03em] text-[var(--ink-primary)] sm:text-[2.75rem]"
        >
          <span className="gradient-text">{messages.intakeHeadline}</span>
        </h1>
        <p className="m-0 max-w-2xl text-pretty text-base leading-relaxed text-[var(--ink-secondary)] sm:text-[1.0625rem]">
          {messages.intakeSubheadline}
        </p>
      </section>

      <form
        onSubmit={handleFormSubmit}
        noValidate
        className="card-surface flex flex-col overflow-hidden rounded-2xl"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-default)] bg-[var(--bg-canvas)]/70 px-5 py-3.5 sm:px-6">
          <label
            htmlFor="client-request-input"
            className="text-sm font-semibold text-[var(--ink-primary)]"
          >
            {messages.requestLabel}
          </label>
          <span
            id="request-char-count"
            className={`text-xs font-medium tabular-nums ${
              tooLong
                ? "text-[var(--danger-ink)]"
                : ready
                ? "text-[var(--ink-secondary)]"
                : "text-[var(--ink-muted)]"
            }`}
          >
            {text.length.toLocaleString()} /{" "}
            {INPUT_LIMITS.MAX_CHARS.toLocaleString()} characters
          </span>
        </div>

        <div className="flex flex-col gap-3 p-5 sm:p-6">
          <p
            id="client-request-hint"
            className="m-0 text-xs leading-relaxed text-[var(--ink-muted)]"
          >
            {messages.requestHint}
          </p>

          <textarea
            id="client-request-input"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              if (selectedSampleId) setSelectedSampleId(null);
              if (localError) setLocalError(null);
            }}
            rows={10}
            disabled={isLoading}
            aria-invalid={displayError ? "true" : undefined}
            aria-describedby="client-request-hint intake-privacy-note request-char-count"
            placeholder={messages.requestPlaceholder}
            className="input-surface w-full resize-y rounded-xl px-4 py-3.5 text-sm leading-relaxed placeholder:text-[var(--ink-muted)] disabled:opacity-60"
          />

          <div
            aria-hidden="true"
            className="h-0.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]"
          >
            <div
              className={`h-full rounded-full transition-[width,background-color] duration-200 ${
                tooLong
                  ? "bg-[var(--danger-border)]"
                  : ready
                  ? "bg-[var(--accent-indigo)]"
                  : "bg-[var(--border-strong)]"
              }`}
              style={{
                width:
                  text.length === 0
                    ? "0%"
                    : `${Math.max(2, fillPercent)}%`,
              }}
            />
          </div>

          {displayError && (
            <div
              role="alert"
              className="flex flex-wrap items-start justify-between gap-2 rounded-xl border border-[var(--danger-border)]/40 bg-[var(--danger-bg)] px-4 py-3 text-sm text-[var(--danger-ink)]"
            >
              <span className="flex items-start gap-2">
                <AlertCircle
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0"
                />
                <span>{displayError}</span>
              </span>
              {!localError && onRetry && (
                <button
                  type="button"
                  onClick={onRetry}
                  className="rounded-lg border border-[var(--danger-border)]/50 bg-[var(--bg-surface)] px-3 py-1 text-xs font-semibold text-[var(--danger-ink)] hover:bg-[var(--danger-bg)]"
                >
                  {messages.retry}
                </button>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <span className="text-xs text-[var(--ink-muted)]">
              {trimmedLength === 0
                ? "Paste a request or pick a sample below."
                : trimmedLength < INPUT_LIMITS.MIN_CHARS
                ? `Add ${INPUT_LIMITS.MIN_CHARS - trimmedLength} more characters to analyze.`
                : tooLong
                ? "Shorten your text to fit within the limit."
                : "Ready to extract deliverables, gaps, and client questions."}
            </span>
            <div className="flex items-center gap-2">
              {text.length > 0 && !isLoading && (
                <button
                  type="button"
                  onClick={() => {
                    setText("");
                    setSelectedSampleId(null);
                    setLocalError(null);
                  }}
                  className="btn-secondary rounded-lg px-3.5 py-2 text-sm font-medium"
                >
                  {messages.clearText}
                </button>
              )}
              <button
                type="submit"
                disabled={isLoading}
                className="btn-primary inline-flex items-center gap-2 rounded-lg px-5 py-2 text-sm font-medium disabled:opacity-70"
              >
                {isLoading ? (
                  <>
                    <Loader2 aria-hidden="true" className="size-4 animate-spin" />
                    <span>{messages.analyzingRequest}</span>
                  </>
                ) : (
                  <>
                    <span>{messages.buildDraftBrief}</span>
                    <ArrowRight aria-hidden="true" className="size-4" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        <div className="border-t border-[var(--border-default)] bg-[var(--bg-canvas)]/60 px-5 py-3 sm:px-6">
          <PrivacyNotice id="intake-privacy-note" compact />
        </div>
      </form>

      <section aria-labelledby="samples-heading" className="flex flex-col gap-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2
            id="samples-heading"
            className="m-0 text-sm font-semibold text-[var(--ink-primary)]"
          >
            {messages.samplesHeading}
          </h2>
          <span className="text-xs text-[var(--ink-muted)]">
            Click a card to load it
          </span>
        </div>
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
          {SAMPLE_REQUESTS.map((sample) => {
            const isSelected = selectedSampleId === sample.id;
            return (
              <button
                key={sample.id}
                type="button"
                disabled={isLoading}
                aria-pressed={isSelected}
                onClick={() => handleLoadSample(sample)}
                className={`card-interactive group flex flex-col items-start gap-2.5 rounded-xl p-4 text-left disabled:opacity-60 ${
                  isSelected
                    ? "!border-[var(--accent-indigo)]/55 bg-[var(--accent-soft)]/70"
                    : ""
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--ink-secondary)]">
                    <FileText
                      aria-hidden="true"
                      className={`size-3.5 ${
                        isSelected
                          ? "text-[var(--accent-indigo)]"
                          : "text-[var(--ink-muted)]"
                      }`}
                    />
                    <span>{sample.tag}</span>
                  </span>
                  {isSelected && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-indigo)]/10 px-2 py-0.5 text-[11px] font-medium text-[var(--accent-indigo)]">
                      <Check aria-hidden="true" className="size-3" />
                      <span>Loaded</span>
                    </span>
                  )}
                </div>
                <span className="text-sm font-semibold leading-snug text-[var(--ink-primary)]">
                  {sample.title}
                </span>
                <span className="text-xs leading-relaxed text-[var(--ink-secondary)]">
                  {sample.summary}
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
