"use client";

import { Globe, Loader2 } from "lucide-react";
import { AI_OUTPUT_AUTO, SUPPORTED_LANGUAGES } from "@/lib/i18n/languages";
import { useLanguage } from "./LanguageProvider";

export function LanguageControls() {
  const {
    uiLanguage,
    outputLanguage,
    messages,
    isTranslating,
    setUiLanguage,
    setOutputLanguage,
  } = useLanguage();

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)]/80 px-2 py-1">
        <label
          htmlFor="ui-lang-select"
          className="inline-flex items-center gap-1 text-xs font-medium text-[var(--ink-muted)]"
        >
          {isTranslating ? (
            <Loader2 aria-hidden="true" className="size-3.5 animate-spin" />
          ) : (
            <Globe aria-hidden="true" className="size-3.5" />
          )}
          <span className="sr-only sm:not-sr-only">{messages.uiLanguage}</span>
        </label>
        <select
          id="ui-lang-select"
          value={uiLanguage}
          onChange={(e) => setUiLanguage(e.target.value)}
          disabled={isTranslating}
          aria-label={messages.uiLanguage}
          className="max-w-[9rem] rounded border-0 bg-transparent px-1 py-0.5 text-xs font-medium text-[var(--ink-primary)] focus-visible:outline-2 disabled:opacity-60"
        >
          {SUPPORTED_LANGUAGES.map((lang) => (
            <option key={lang.code} value={lang.code}>
              {lang.nativeName} ({lang.name})
            </option>
          ))}
        </select>
      </div>

      <div className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-default)] bg-[var(--bg-canvas)]/80 px-2 py-1">
        <label
          htmlFor="output-lang-select"
          className="hidden text-xs font-medium text-[var(--ink-muted)] md:inline"
        >
          {messages.outputLanguage}
        </label>
        <select
          id="output-lang-select"
          value={outputLanguage}
          onChange={(e) => setOutputLanguage(e.target.value)}
          aria-label={messages.outputLanguage}
          className="max-w-[9rem] rounded border-0 bg-transparent px-1 py-0.5 text-xs font-medium text-[var(--ink-primary)] focus-visible:outline-2"
        >
          <option value={AI_OUTPUT_AUTO}>{messages.autoDetect}</option>
          {SUPPORTED_LANGUAGES.map((lang) => (
            <option key={lang.code} value={lang.code}>
              {lang.nativeName} ({lang.name})
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
