"use client";

import {
  AlertCircle,
  LayoutTemplate,
  Loader2,
  Monitor,
  RefreshCw,
  RotateCcw,
  Smartphone,
} from "lucide-react";
import { useState } from "react";
import type { DraftLayoutPreview } from "@/lib/types";
import type { SourceHighlight } from "./SourcePane";
import { WireframeSectionCard } from "./WireframeRenderer";

interface PreviewTabProps {
  preview: DraftLayoutPreview | null;
  currentFingerprint: string;
  isLoading: boolean;
  error: string | null;
  onGenerate: () => void;
  onHighlight: (highlight: SourceHighlight) => void;
  onKeepSection: (pageId: string, sectionId: string) => void;
  onRemoveSection: (pageId: string, sectionId: string) => void;
  onRestoreSection: (pageId: string, sectionId: string) => void;
}

export function PreviewTab({
  preview,
  currentFingerprint,
  isLoading,
  error,
  onGenerate,
  onHighlight,
  onKeepSection,
  onRemoveSection,
  onRestoreSection,
}: PreviewTabProps) {
  const [viewport, setViewport] = useState<"desktop" | "mobile">("desktop");
  const [selectedPageId, setSelectedPageId] = useState<string | null>(null);

  const isOutOfDate =
    preview !== null && preview.briefFingerprint !== currentFingerprint;

  const activePage = preview?.pages.length
    ? preview.pages.find((p) => p.id === selectedPageId) ?? preview.pages[0]
    : null;

  const visibleSections = activePage
    ? activePage.sections.filter((s) => s.userDecision !== "removed")
    : [];
  const removedSections = activePage
    ? activePage.sections.filter((s) => s.userDecision === "removed")
    : [];

  return (
    <div className="flex flex-col gap-4">
      <div
        role="note"
        className="card-surface flex flex-wrap items-center justify-between gap-3 rounded-xl px-4 py-3 text-[var(--ink-primary)]"
      >
        <div className="flex items-center gap-2 text-xs font-semibold sm:text-sm">
          <LayoutTemplate aria-hidden="true" className="size-4 shrink-0" />
          <span>Draft layout for discussion, not the final design</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Preview viewport size"
            className="inline-flex rounded-lg border border-[var(--border-default)] bg-[var(--bg-subtle)] p-0.5"
          >
            <button
              type="button"
              aria-pressed={viewport === "desktop"}
              onClick={() => setViewport("desktop")}
              className={`inline-flex items-center gap-1 rounded px-2.5 py-1 text-xs font-semibold ${
                viewport === "desktop"
                  ? "bg-neutral-900 text-white"
                  : "text-neutral-700 hover:bg-neutral-100"
              }`}
            >
              <Monitor aria-hidden="true" className="size-3.5" />
              <span>Desktop</span>
            </button>
            <button
              type="button"
              aria-pressed={viewport === "mobile"}
              onClick={() => setViewport("mobile")}
              className={`inline-flex items-center gap-1 rounded px-2.5 py-1 text-xs font-semibold ${
                viewport === "mobile"
                  ? "bg-neutral-900 text-white"
                  : "text-neutral-700 hover:bg-neutral-100"
              }`}
            >
              <Smartphone aria-hidden="true" className="size-3.5" />
              <span>Mobile</span>
            </button>
          </div>

          <button
            type="button"
            disabled={isLoading}
            onClick={onGenerate}
            className="btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium disabled:opacity-60"
          >
            {isLoading ? (
              <Loader2 aria-hidden="true" className="size-3.5 animate-spin" />
            ) : (
              <RefreshCw aria-hidden="true" className="size-3.5" />
            )}
            <span>{preview ? "Update preview" : "Generate preview"}</span>
          </button>
        </div>
      </div>

      {isOutOfDate && !isLoading && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-dashed border-[var(--unclear-border)] bg-[var(--unclear-bg)] px-3.5 py-2.5 text-xs text-[var(--unclear-ink)]"
        >
          <span>
            The brief changed since this preview was generated. Refresh to sync
            pages and sections.
          </span>
          <button
            type="button"
            onClick={onGenerate}
            className="rounded border border-[var(--unclear-border)] bg-white px-2.5 py-1 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
          >
            Refresh now
          </button>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-start justify-between gap-2 rounded-lg border border-[var(--danger-border)] bg-[var(--danger-bg)] px-3.5 py-2.5 text-sm text-[var(--danger-ink)]"
        >
          <span className="flex items-start gap-2">
            <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <span>{error}</span>
          </span>
          <button
            type="button"
            onClick={onGenerate}
            className="rounded border border-[var(--danger-border)] bg-white px-2.5 py-1 text-xs font-semibold text-[var(--danger-ink)]"
          >
            Retry
          </button>
        </div>
      )}

      {isLoading && !preview && (
        <div className="flex items-center justify-center gap-2 rounded-xl border border-neutral-300 bg-white px-6 py-12 text-sm text-neutral-700">
          <Loader2 aria-hidden="true" className="size-4 animate-spin" />
          <span>Drafting low-fidelity wireframe from your brief…</span>
        </div>
      )}

      {!isLoading && !preview && !error && (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-neutral-400 bg-white px-6 py-10 text-center">
          <LayoutTemplate aria-hidden="true" className="size-6 text-neutral-600" />
          <p className="m-0 text-sm font-medium text-neutral-900">
            No draft layout generated yet.
          </p>
          <p className="m-0 max-w-md text-xs text-neutral-600">
            Generates neutral grayscale wireframes from a fixed set of React
            components. Confirmed sections use solid outlines; suggestions use
            dashed outlines.
          </p>
          <button
            type="button"
            onClick={onGenerate}
            className="btn-primary rounded-lg px-4 py-2 text-xs font-medium"
          >
            Generate draft preview
          </button>
        </div>
      )}

      {preview && !preview.canPreview && (
        <div className="flex flex-col gap-2 rounded-xl border border-dashed border-neutral-500 bg-neutral-50 px-5 py-6 text-neutral-900">
          <h3 className="m-0 text-sm font-semibold">No preview shown</h3>
          <p className="m-0 text-sm text-neutral-700">
            {preview.reasonIfNoPreview ??
              "There is not enough information in this brief or it is not a website request."}
          </p>
        </div>
      )}

      {preview && preview.canPreview && activePage && (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-700">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-3 w-5 border-2 border-solid border-neutral-800 bg-white" />
                <span>Solid outline: Confirmed (click to highlight quote)</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-3 w-5 border-2 border-dashed border-neutral-500 bg-neutral-50" />
                <span>Dashed outline: Suggestion, not confirmed</span>
              </span>
            </div>
            {isLoading && (
              <span className="inline-flex items-center gap-1 font-medium text-neutral-800">
                <Loader2 aria-hidden="true" className="size-3.5 animate-spin" />
                <span>Updating…</span>
              </span>
            )}
          </div>

          {preview.pages.length > 1 && (
            <div
              role="group"
              aria-label="Wireframe pages"
              className="flex flex-wrap gap-1.5"
            >
              {preview.pages.map((page) => {
                const selected = page.id === activePage.id;
                return (
                  <button
                    key={page.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setSelectedPageId(page.id)}
                    className={`rounded-md border px-3 py-1.5 text-xs font-semibold ${
                      selected
                        ? "border-neutral-900 bg-neutral-900 text-white"
                        : "border-neutral-400 bg-white text-neutral-800 hover:bg-neutral-100"
                    }`}
                  >
                    {page.name}{" "}
                    <span className="font-normal opacity-75">({page.route})</span>
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex justify-center rounded-xl border border-neutral-300 bg-neutral-200/70 p-3 sm:p-5">
            <div
              className={`wireframe-frame w-full rounded-xl border border-neutral-300 bg-white p-3 shadow-xs transition-[max-width] duration-200 sm:p-4 ${
                viewport === "mobile" ? "max-w-[375px]" : "max-w-full"
              }`}
            >
              <div className="mb-3 flex items-center justify-between gap-2 border-b border-neutral-300 pb-2 text-xs text-neutral-700">
                <span className="font-semibold text-neutral-900">
                  {activePage.name} ({activePage.route})
                </span>
                <span className="uppercase tracking-wide">
                  {viewport === "mobile" ? "Mobile (~375px)" : "Desktop"}
                </span>
              </div>

              {visibleSections.length === 0 ? (
                <p className="m-0 rounded border border-dashed border-neutral-400 bg-neutral-100 px-3 py-6 text-center text-xs text-neutral-700">
                  All sections on this page were removed. Restore them below or
                  regenerate the preview.
                </p>
              ) : (
                <div className="flex flex-col gap-3">
                  {visibleSections.map((section) => (
                    <WireframeSectionCard
                      key={section.id}
                      section={section}
                      pageName={activePage.name}
                      onHighlight={onHighlight}
                      onKeep={() => onKeepSection(activePage.id, section.id)}
                      onRemove={() => onRemoveSection(activePage.id, section.id)}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>

          {removedSections.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 rounded-lg border border-neutral-300 bg-neutral-50 px-3 py-2 text-xs text-neutral-700">
              <span>Removed sections:</span>
              {removedSections.map((sec) => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => onRestoreSection(activePage.id, sec.id)}
                  className="inline-flex items-center gap-1 rounded border border-neutral-400 bg-white px-2 py-0.5 text-xs font-medium text-neutral-900 hover:bg-neutral-100"
                >
                  <RotateCcw aria-hidden="true" className="size-3" />
                  <span>Restore {sec.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
