"use client";

import {
  AlertCircle,
  Calendar,
  Check,
  ChevronDown,
  ChevronUp,
  Download,
  Image as ImageIcon,
  ImagePlus,
  Loader2,
  MapPin,
  Monitor,
  RefreshCw,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { useState } from "react";
import type {
  MockupImageResult,
  SampleDocumentSection,
  SampleOutput,
  SampleStylePreset,
  SampleWebsiteSection,
} from "@/lib/types";
import { CopyButton } from "./CopyButton";
import { useLanguage } from "./LanguageProvider";

interface SampleOutputTabProps {
  sampleOutput: SampleOutput | null;
  mockupImage: MockupImageResult | null;
  currentFingerprint: string;
  isWebsiteProject: boolean;
  isLoading: boolean;
  error: string | null;
  isGeneratingImage: boolean;
  imageError: string | null;
  onGenerate: () => void;
  onGenerateImage: (viewport: "desktop" | "mobile") => void;
}

const PRESET_STYLES: Record<
  SampleStylePreset,
  {
    canvas: string;
    surface: string;
    accent: string;
    accentSoft: string;
    ink: string;
    muted: string;
    border: string;
  }
> = {
  editorial_warm: {
    canvas: "#FAF8F4",
    surface: "#FFFFFF",
    accent: "#1F4B3B",
    accentSoft: "#E9F2EE",
    ink: "#1E1C18",
    muted: "#5C574D",
    border: "#E2DDD2",
  },
  artisan_earthy: {
    canvas: "#F6F1EA",
    surface: "#FFFDFA",
    accent: "#7C3F28",
    accentSoft: "#F3E4DC",
    ink: "#261B16",
    muted: "#6B564B",
    border: "#E0D5C8",
  },
  modern_minimal: {
    canvas: "#F8FAFC",
    surface: "#FFFFFF",
    accent: "#1E293B",
    accentSoft: "#E2E8F0",
    ink: "#0F172A",
    muted: "#475569",
    border: "#CBD5E1",
  },
  crisp_studio: {
    canvas: "#F4F6FB",
    surface: "#FFFFFF",
    accent: "#1D4ED8",
    accentSoft: "#DBEAFE",
    ink: "#111827",
    muted: "#4B5563",
    border: "#D1D5DB",
  },
};

function PlaceholderPill({ visible }: { visible: boolean }) {
  if (!visible) return null;
  return (
    <span className="inline-flex items-center rounded-full border border-dashed border-amber-600 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-900">
      Illustrative placeholder
    </span>
  );
}

function formatDocumentAsMarkdown(sample: SampleOutput): string {
  const lines: string[] = [
    `# ${sample.title} (Illustrative Sample Output)`,
    "",
    "> Generated for discussion. Placeholder items are NOT confirmed client facts.",
    "",
    sample.summary,
    "",
  ];

  for (const sec of sample.documentSections) {
    lines.push(
      `## ${sec.heading}${sec.isPlaceholder ? " [Illustrative placeholder]" : ""}`
    );
    if (sec.body) lines.push(sec.body);
    if (sec.items.length > 0) {
      sec.items.forEach((item) => {
        lines.push(
          sec.contentType === "checklist" ? `- [ ] ${item}` : `- ${item}`
        );
      });
    }
    if (sec.rows.length > 0) {
      sec.rows.forEach((r) => {
        lines.push(
          `| ${r.col1} | ${r.col2}${r.col3 ? ` | ${r.col3}` : ""} |`
        );
      });
    }
    lines.push("");
  }

  if (sample.assumptionsMade.length > 0) {
    lines.push("## Assumptions / placeholders used");
    sample.assumptionsMade.forEach((a) => lines.push(`- ${a}`));
  }

  return lines.join("\n").trimEnd();
}

function SampleWebsiteSectionView({
  section,
  theme,
  brandName,
  showBadges,
  pages,
  activePageId,
  onNavigate,
  onDemoNotice,
}: {
  section: SampleWebsiteSection;
  theme: (typeof PRESET_STYLES)[SampleStylePreset];
  brandName: string;
  showBadges: boolean;
  pages: { id: string; name: string }[];
  activePageId: string;
  onNavigate: (pageId: string) => void;
  onDemoNotice: (msg: string) => void;
}) {
  const [selectedFilter, setSelectedFilter] = useState<string>("All");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [formSent, setFormSent] = useState(false);

  const badge = showBadges ? (
    <div className="mb-2 flex flex-wrap items-center gap-2">
      <PlaceholderPill visible={section.isPlaceholder} />
    </div>
  ) : null;

  switch (section.type) {
    case "header":
      return (
        <header
          style={{
            backgroundColor: theme.surface,
            borderBottom: `1px solid ${theme.border}`,
          }}
          className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6"
        >
          <span
            style={{ color: theme.ink }}
            className="text-sm font-bold tracking-tight sm:text-base"
          >
            {brandName}
          </span>
          <nav
            aria-label="Sample website navigation"
            className="flex flex-wrap items-center gap-1.5"
          >
            {pages.map((p) => {
              const active = p.id === activePageId;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onNavigate(p.id)}
                  style={{
                    backgroundColor: active ? theme.accentSoft : "transparent",
                    color: active ? theme.accent : theme.muted,
                  }}
                  className="rounded-md px-2.5 py-1 text-xs font-semibold transition-colors hover:opacity-80"
                >
                  {p.name}
                </button>
              );
            })}
          </nav>
        </header>
      );

    case "hero":
      return (
        <section
          style={{ backgroundColor: theme.canvas, color: theme.ink }}
          className="px-4 py-8 sm:px-6 sm:py-10"
        >
          {badge}
          <div className="wireframe-hero-inner flex flex-col gap-5">
            <div className="flex flex-col gap-3">
              <h3
                style={{ color: theme.ink }}
                className="m-0 text-balance text-2xl font-bold leading-tight sm:text-3xl"
              >
                {section.heading}
              </h3>
              {section.subheading && (
                <p
                  style={{ color: theme.muted }}
                  className="m-0 text-sm leading-relaxed sm:text-base"
                >
                  {section.subheading}
                </p>
              )}
              {section.body && (
                <p style={{ color: theme.muted }} className="m-0 text-xs leading-relaxed">
                  {section.body}
                </p>
              )}
              {section.ctaLabel && (
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      onDemoNotice(
                        `Sample action "${section.ctaLabel}" — demo preview only.`
                      )
                    }
                    style={{ backgroundColor: theme.accent }}
                    className="rounded-md px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
                  >
                    {section.ctaLabel}
                  </button>
                </div>
              )}
            </div>
            <div
              style={{
                backgroundColor: theme.accentSoft,
                border: `1px dashed ${theme.border}`,
                color: theme.muted,
              }}
              className="flex min-h-[11rem] flex-col items-center justify-center gap-1.5 rounded-xl p-4 text-center text-xs"
            >
              <ImageIcon aria-hidden="true" className="size-6 opacity-70" />
              <span>Hero photography placeholder</span>
            </div>
          </div>
        </section>
      );

    case "product_grid": {
      const categories = [
        "All",
        ...Array.from(
          new Set(
            section.cards
              .map((c) => c.subtitle)
              .filter((s): s is string => Boolean(s))
          )
        ),
      ];
      const shownCards =
        selectedFilter === "All"
          ? section.cards
          : section.cards.filter((c) => c.subtitle === selectedFilter);

      return (
        <section
          style={{ backgroundColor: theme.surface, color: theme.ink }}
          className="px-4 py-6 sm:px-6"
        >
          {badge}
          <h3 className="m-0 text-lg font-semibold">{section.heading}</h3>
          {section.subheading && (
            <p style={{ color: theme.muted }} className="mt-1 mb-3 text-xs">
              {section.subheading}
            </p>
          )}
          {categories.length > 1 && (
            <div className="mt-3 mb-4 flex flex-wrap gap-1.5">
              {categories.map((cat) => {
                const active = selectedFilter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedFilter(cat)}
                    style={{
                      backgroundColor: active ? theme.accent : theme.canvas,
                      color: active ? "#FFFFFF" : theme.ink,
                      borderColor: active ? theme.accent : theme.border,
                    }}
                    className="rounded-full border px-3 py-1 text-xs font-medium"
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          )}
          <div className="wireframe-grid-auto wireframe-grid-3 mt-3">
            {shownCards.map((card, idx) => (
              <div
                key={idx}
                style={{
                  backgroundColor: theme.canvas,
                  border: `1px solid ${theme.border}`,
                }}
                className="flex flex-col gap-2 rounded-lg p-3"
              >
                <div
                  style={{
                    backgroundColor: theme.accentSoft,
                    color: theme.muted,
                  }}
                  className="flex aspect-[4/3] items-center justify-center rounded-md text-[11px]"
                >
                  <ImageIcon aria-hidden="true" className="mr-1 size-4" />
                  <span>Photo</span>
                </div>
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-semibold">{card.title}</span>
                  {card.meta && (
                    <span
                      style={{ color: theme.accent }}
                      className="text-xs font-semibold"
                    >
                      {card.meta}
                    </span>
                  )}
                </div>
                {card.description && (
                  <p
                    style={{ color: theme.muted }}
                    className="m-0 text-[11px] leading-relaxed"
                  >
                    {card.description}
                  </p>
                )}
                {showBadges && card.isPlaceholder && (
                  <PlaceholderPill visible />
                )}
              </div>
            ))}
          </div>
        </section>
      );
    }

    case "faq":
      return (
        <section
          style={{ backgroundColor: theme.canvas, color: theme.ink }}
          className="px-4 py-6 sm:px-6"
        >
          {badge}
          <h3 className="m-0 mb-3 text-lg font-semibold">{section.heading}</h3>
          <div className="flex flex-col gap-2">
            {section.cards.map((card, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={idx}
                  style={{
                    backgroundColor: theme.surface,
                    border: `1px solid ${theme.border}`,
                  }}
                  className="rounded-lg"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left text-xs font-semibold"
                  >
                    <span>{card.title}</span>
                    {isOpen ? (
                      <ChevronUp aria-hidden="true" className="size-4 shrink-0" />
                    ) : (
                      <ChevronDown aria-hidden="true" className="size-4 shrink-0" />
                    )}
                  </button>
                  {isOpen && (
                    <div
                      style={{ color: theme.muted }}
                      className="px-3.5 pb-3 text-xs leading-relaxed"
                    >
                      {card.description ?? "Sample answer placeholder."}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      );

    case "form":
    case "booking":
      return (
        <section
          style={{ backgroundColor: theme.surface, color: theme.ink }}
          className="px-4 py-6 sm:px-6"
        >
          {badge}
          <div className="wireframe-grid-auto items-start">
            <div>
              <h3 className="m-0 text-lg font-semibold">{section.heading}</h3>
              {section.subheading && (
                <p style={{ color: theme.muted }} className="mt-1 mb-2 text-xs">
                  {section.subheading}
                </p>
              )}
              {section.type === "booking" && (
                <div
                  style={{
                    backgroundColor: theme.accentSoft,
                    border: `1px dashed ${theme.border}`,
                    color: theme.muted,
                  }}
                  className="mt-3 flex items-center gap-2 rounded-lg p-3 text-xs"
                >
                  <Calendar aria-hidden="true" className="size-4 shrink-0" />
                  <span>Interactive booking calendar slot placeholder</span>
                </div>
              )}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setFormSent(true);
                onDemoNotice("Demo form submitted — no data was sent anywhere.");
              }}
              style={{
                backgroundColor: theme.canvas,
                border: `1px solid ${theme.border}`,
              }}
              className="flex flex-col gap-2.5 rounded-lg p-3.5"
            >
              {(section.cards.length > 0
                ? section.cards.slice(0, 4)
                : [
                    { title: "Name", subtitle: null, meta: null, description: "Your full name", isPlaceholder: true },
                    { title: "Email", subtitle: null, meta: null, description: "you@example.com", isPlaceholder: true },
                    { title: "Message", subtitle: null, meta: null, description: "Tell us about your inquiry", isPlaceholder: true },
                  ]
              ).map((field, idx) => (
                <label key={idx} className="flex flex-col gap-1 text-xs font-medium">
                  <span>{field.title}</span>
                  <input
                    type="text"
                    placeholder={field.description ?? field.title}
                    style={{
                      backgroundColor: theme.surface,
                      borderColor: theme.border,
                    }}
                    className="rounded border px-2.5 py-1.5 text-xs"
                  />
                </label>
              ))}
              <button
                type="submit"
                style={{ backgroundColor: theme.accent }}
                className="mt-1 inline-flex w-fit items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-semibold text-white hover:opacity-90"
              >
                {formSent ? (
                  <>
                    <Check aria-hidden="true" className="size-3.5" />
                    <span>Demo submitted</span>
                  </>
                ) : (
                  <span>{section.ctaLabel ?? "Send inquiry"}</span>
                )}
              </button>
            </form>
          </div>
        </section>
      );

    case "map_location":
      return (
        <section
          style={{ backgroundColor: theme.canvas, color: theme.ink }}
          className="px-4 py-6 sm:px-6"
        >
          {badge}
          <div className="wireframe-grid-auto">
            <div
              style={{
                backgroundColor: theme.accentSoft,
                border: `1px dashed ${theme.border}`,
                color: theme.muted,
              }}
              className="flex min-h-[8rem] flex-col items-center justify-center gap-1.5 rounded-lg p-4 text-xs"
            >
              <MapPin aria-hidden="true" className="size-5" />
              <span>Map embed placeholder</span>
            </div>
            <div className="flex flex-col gap-2">
              <h3 className="m-0 text-lg font-semibold">{section.heading}</h3>
              {section.body && (
                <p style={{ color: theme.muted }} className="m-0 text-xs leading-relaxed">
                  {section.body}
                </p>
              )}
              {section.cards.map((c, idx) => (
                <div key={idx} className="text-xs">
                  <span className="font-semibold">{c.title}: </span>
                  <span style={{ color: theme.muted }}>
                    {c.description ?? c.meta ?? "TBD"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      );

    case "footer":
      return (
        <footer
          style={{
            backgroundColor: theme.ink,
            color: "#F5F5F4",
          }}
          className="flex flex-wrap items-center justify-between gap-3 px-4 py-5 text-xs sm:px-6"
        >
          <div>
            <p className="m-0 font-semibold">{brandName}</p>
            {section.body && (
              <p className="mt-1 mb-0 opacity-75">{section.body}</p>
            )}
          </div>
          <div className="flex flex-wrap gap-3 opacity-85">
            {pages.slice(0, 4).map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => onNavigate(p.id)}
                className="border-0 bg-transparent p-0 text-xs text-inherit underline-offset-2 hover:underline"
              >
                {p.name}
              </button>
            ))}
          </div>
        </footer>
      );

    default:
      return (
        <section
          style={{ backgroundColor: theme.surface, color: theme.ink }}
          className="px-4 py-6 sm:px-6"
        >
          {badge}
          <h3 className="m-0 text-lg font-semibold">{section.heading}</h3>
          {section.subheading && (
            <p style={{ color: theme.muted }} className="mt-1 mb-2 text-xs">
              {section.subheading}
            </p>
          )}
          {section.body && (
            <p style={{ color: theme.muted }} className="m-0 text-xs leading-relaxed">
              {section.body}
            </p>
          )}
          {section.cards.length > 0 && (
            <div className="wireframe-grid-auto wireframe-grid-3 mt-4">
              {section.cards.map((card, idx) => (
                <div
                  key={idx}
                  style={{
                    backgroundColor: theme.canvas,
                    border: `1px solid ${theme.border}`,
                  }}
                  className="flex flex-col gap-1.5 rounded-lg p-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-semibold">{card.title}</span>
                    {card.meta && (
                      <span
                        style={{ color: theme.accent }}
                        className="text-xs font-semibold"
                      >
                        {card.meta}
                      </span>
                    )}
                  </div>
                  {card.subtitle && (
                    <span style={{ color: theme.muted }} className="text-[11px]">
                      {card.subtitle}
                    </span>
                  )}
                  {card.description && (
                    <p
                      style={{ color: theme.muted }}
                      className="m-0 text-[11px] leading-relaxed"
                    >
                      {card.description}
                    </p>
                  )}
                  {showBadges && card.isPlaceholder && (
                    <PlaceholderPill visible />
                  )}
                </div>
              ))}
            </div>
          )}
          {section.ctaLabel && (
            <button
              type="button"
              onClick={() =>
                onDemoNotice(
                  `Sample action "${section.ctaLabel}" — demo preview only.`
                )
              }
              style={{ backgroundColor: theme.accent }}
              className="mt-4 rounded-md px-3.5 py-2 text-xs font-semibold text-white hover:opacity-90"
            >
              {section.ctaLabel}
            </button>
          )}
        </section>
      );
  }
}

function DocumentSectionView({
  section,
  showBadges,
}: {
  section: SampleDocumentSection;
  showBadges: boolean;
}) {
  return (
    <section className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] p-4">
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <h3 className="m-0 text-sm font-semibold text-[var(--ink-primary)]">
          {section.heading}
        </h3>
        {showBadges && <PlaceholderPill visible={section.isPlaceholder} />}
      </div>
      {section.body &&
        (section.contentType === "code_outline" ? (
          <pre className="overflow-x-auto rounded-md bg-neutral-900 p-3 text-xs text-neutral-100">
            <code>{section.body}</code>
          </pre>
        ) : (
          <p className="m-0 whitespace-pre-wrap text-sm leading-relaxed text-[var(--ink-secondary)]">
            {section.body}
          </p>
        ))}
      {section.items.length > 0 && (
        <ul className="mt-2 mb-0 flex list-disc flex-col gap-1 pl-5 text-sm text-[var(--ink-primary)]">
          {section.items.map((item, idx) => (
            <li key={idx}>{item}</li>
          ))}
        </ul>
      )}
      {section.rows.length > 0 && (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <tbody>
              {section.rows.map((row, idx) => (
                <tr key={idx} className="border-t border-[var(--border-default)]">
                  <th
                    scope="row"
                    className="py-2 pr-3 font-semibold text-[var(--ink-primary)]"
                  >
                    {row.col1}
                  </th>
                  <td className="py-2 pr-3 text-[var(--ink-secondary)]">
                    {row.col2}
                  </td>
                  {row.col3 && (
                    <td className="py-2 text-[var(--ink-muted)]">{row.col3}</td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function downloadDataUrl(dataUrl: string, filename: string) {
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
}

async function downloadSvgAsPng(svgDataUrl: string, filename: string) {
  const img = new window.Image();
  img.crossOrigin = "anonymous";
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error("Could not decode mockup image"));
    img.src = svgDataUrl;
  });
  const canvas = document.createElement("canvas");
  canvas.width = img.naturalWidth || 1200;
  canvas.height = img.naturalHeight || 880;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0);
  downloadDataUrl(canvas.toDataURL("image/png"), filename);
}

export function SampleOutputTab({
  sampleOutput,
  mockupImage,
  currentFingerprint,
  isWebsiteProject,
  isLoading,
  error,
  isGeneratingImage,
  imageError,
  onGenerate,
  onGenerateImage,
}: SampleOutputTabProps) {
  const { messages } = useLanguage();
  const [viewport, setViewport] = useState<"desktop" | "mobile">("desktop");
  const [selectedPageId, setSelectedPageId] = useState<string | null>(null);
  const [showBadges, setShowBadges] = useState(true);
  const [demoNotice, setDemoNotice] = useState<string | null>(null);

  const isOutOfDate =
    sampleOutput !== null && sampleOutput.briefFingerprint !== currentFingerprint;

  const theme = sampleOutput
    ? PRESET_STYLES[sampleOutput.stylePreset]
    : PRESET_STYLES.editorial_warm;

  const activePage = sampleOutput?.websitePages.length
    ? sampleOutput.websitePages.find((p) => p.id === selectedPageId) ??
      sampleOutput.websitePages[0]
    : null;

  return (
    <div className="flex flex-col gap-4">
      <div
        role="note"
        className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-dashed border-[var(--unclear-border)] bg-[var(--unclear-bg)] px-4 py-3 text-xs text-[var(--unclear-ink)]"
      >
        <div className="flex items-start gap-2">
          <Sparkles aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <p className="m-0 leading-relaxed">{messages.sampleOutputBanner}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {sampleOutput?.kind === "document" && (
            <CopyButton
              label={messages.copySample}
              getText={() => formatDocumentAsMarkdown(sampleOutput)}
            />
          )}
          <button
            type="button"
            disabled={isLoading}
            onClick={onGenerate}
            className="inline-flex items-center gap-1.5 rounded-md border border-[var(--accent)] bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[var(--accent-hover)] disabled:opacity-60"
          >
            {isLoading ? (
              <Loader2 aria-hidden="true" className="size-3.5 animate-spin" />
            ) : (
              <RefreshCw aria-hidden="true" className="size-3.5" />
            )}
            <span>
              {sampleOutput ? "Regenerate sample" : "Generate sample output"}
            </span>
          </button>
        </div>
      </div>

      {/* AI-generated layout mockup image section */}
      <section
        aria-labelledby="ai-layout-image-heading"
        className="flex flex-col gap-3 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2
              id="ai-layout-image-heading"
              className="m-0 flex items-center gap-2 text-sm font-semibold text-[var(--ink-primary)]"
            >
              <ImagePlus aria-hidden="true" className="size-4 text-[var(--accent)]" />
              <span>AI visual website layout image</span>
            </h2>
            <p className="mt-0.5 mb-0 text-xs text-[var(--ink-secondary)]">
              Generates a visual picture of how the requested layout looks
              (uses QuiverAI text-to-SVG when configured, Gemini Nano Banana
              raster images when image quota is enabled, or renders a crisp
              structured SVG/PNG mockup on free tier).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={isGeneratingImage}
              onClick={() => onGenerateImage("desktop")}
              className="inline-flex items-center gap-1.5 rounded-md border border-[var(--accent)] bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[var(--accent-hover)] disabled:opacity-60"
            >
              {isGeneratingImage ? (
                <Loader2 aria-hidden="true" className="size-3.5 animate-spin" />
              ) : (
                <Monitor aria-hidden="true" className="size-3.5" />
              )}
              <span>
                {isGeneratingImage
                  ? messages.generatingMockupImage
                  : mockupImage
                  ? `${messages.regenerateImage} (${messages.desktop})`
                  : `${messages.generateMockupImage} (${messages.desktop})`}
              </span>
            </button>
            <button
              type="button"
              disabled={isGeneratingImage}
              onClick={() => onGenerateImage("mobile")}
              className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)] disabled:opacity-60"
            >
              <Smartphone aria-hidden="true" className="size-3.5" />
              <span>{messages.mobile}</span>
            </button>
          </div>
        </div>

        {imageError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-[var(--danger-border)] bg-[var(--danger-bg)] px-3 py-2 text-xs text-[var(--danger-ink)]"
          >
            <AlertCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            <span>{imageError}</span>
          </div>
        )}

        {mockupImage && (
          <div className="flex flex-col gap-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--ink-secondary)]">
              <span className="rounded-full border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-2.5 py-0.5 font-medium text-[var(--ink-primary)]">
                {mockupImage.engine === "quiver-svg"
                  ? `QuiverAI SVG (${mockupImage.model})`
                  : mockupImage.engine === "gemini-image"
                  ? `AI raster image (${mockupImage.model})`
                  : `Vector layout mockup (${mockupImage.model})`}
                {" · "}
                {mockupImage.viewport}
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {mockupImage.mimeType === "image/svg+xml" ? (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        downloadDataUrl(
                          mockupImage.dataUrl,
                          `briefready-mockup-${mockupImage.viewport}.svg`
                        )
                      }
                      className="inline-flex items-center gap-1 rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
                    >
                      <Download aria-hidden="true" className="size-3.5" />
                      <span>Download SVG</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        void downloadSvgAsPng(
                          mockupImage.dataUrl,
                          `briefready-mockup-${mockupImage.viewport}.png`
                        )
                      }
                      className="inline-flex items-center gap-1 rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
                    >
                      <Download aria-hidden="true" className="size-3.5" />
                      <span>Download PNG</span>
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      downloadDataUrl(
                        mockupImage.dataUrl,
                        `briefready-mockup-${mockupImage.viewport}.png`
                      )
                    }
                    className="inline-flex items-center gap-1 rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--ink-primary)] hover:bg-[var(--bg-subtle)]"
                  >
                    <Download aria-hidden="true" className="size-3.5" />
                    <span>{messages.downloadImage}</span>
                  </button>
                )}
              </div>
            </div>

            <div className="flex justify-center overflow-hidden rounded-lg border border-[var(--border-default)] bg-[var(--bg-subtle)] p-2 sm:p-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={mockupImage.dataUrl}
                alt={`Generated ${mockupImage.viewport} website layout mockup for the client request`}
                className={`h-auto rounded-md border border-[var(--border-strong)] bg-white shadow-sm ${
                  mockupImage.viewport === "mobile"
                    ? "max-h-[42rem] w-auto max-w-[340px]"
                    : "w-full max-w-full"
                }`}
              />
            </div>
            <p className="m-0 text-[11px] text-[var(--ink-muted)]">
              {mockupImage.note}
            </p>
          </div>
        )}
      </section>

      {isOutOfDate && !isLoading && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-subtle)] px-3.5 py-2 text-xs text-[var(--ink-secondary)]"
        >
          <span>Your brief changed since this sample was generated.</span>
          <button
            type="button"
            onClick={onGenerate}
            className="rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-semibold text-[var(--ink-primary)]"
          >
            Update sample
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

      {isLoading && !sampleOutput && (
        <div className="flex items-center justify-center gap-2 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] px-6 py-12 text-sm text-[var(--ink-secondary)]">
          <Loader2 aria-hidden="true" className="size-4 animate-spin" />
          <span>
            Creating an illustrative{" "}
            {isWebsiteProject ? "website mockup" : "deliverable sample"}…
          </span>
        </div>
      )}

      {!isLoading && !sampleOutput && !error && (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] px-6 py-10 text-center">
          <Sparkles aria-hidden="true" className="size-6 text-[var(--accent)]" />
          <p className="m-0 text-sm font-semibold text-[var(--ink-primary)]">
            Generate a concrete sample of what the client asked for
          </p>
          <p className="m-0 max-w-md text-xs text-[var(--ink-secondary)]">
            {isWebsiteProject
              ? "Creates an interactive multi-page website mockup (navigable pages, product filters, FAQ accordions, demo forms) with clear placeholder badges for unconfirmed details."
              : "Creates a structured draft sample deliverable (copy, outline, checklist, table, or spec) with clear placeholder badges for unconfirmed details."}
          </p>
          <button
            type="button"
            onClick={onGenerate}
            className="rounded-md border border-[var(--accent)] bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
          >
            Generate sample output
          </button>
        </div>
      )}

      {sampleOutput && (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="m-0 text-base font-semibold text-[var(--ink-primary)]">
                {sampleOutput.title}
              </h2>
              <p className="m-0 text-xs text-[var(--ink-secondary)]">
                {sampleOutput.summary}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--ink-primary)]">
                <input
                  type="checkbox"
                  checked={showBadges}
                  onChange={(e) => setShowBadges(e.target.checked)}
                  className="size-3.5 accent-[var(--accent)]"
                />
                <span>Show placeholder badges</span>
              </label>

              {sampleOutput.kind === "website" && (
                <div
                  role="group"
                  aria-label="Sample website viewport"
                  className="inline-flex rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] p-0.5"
                >
                  <button
                    type="button"
                    aria-pressed={viewport === "desktop"}
                    onClick={() => setViewport("desktop")}
                    className={`inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-semibold ${
                      viewport === "desktop"
                        ? "bg-[var(--ink-primary)] text-white"
                        : "text-[var(--ink-secondary)]"
                    }`}
                  >
                    <Monitor aria-hidden="true" className="size-3.5" />
                    <span>Desktop</span>
                  </button>
                  <button
                    type="button"
                    aria-pressed={viewport === "mobile"}
                    onClick={() => setViewport("mobile")}
                    className={`inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-semibold ${
                      viewport === "mobile"
                        ? "bg-[var(--ink-primary)] text-white"
                        : "text-[var(--ink-secondary)]"
                    }`}
                  >
                    <Smartphone aria-hidden="true" className="size-3.5" />
                    <span>Mobile</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {demoNotice && (
            <div
              role="status"
              className="flex items-center justify-between gap-2 rounded-md border border-[var(--accent)] bg-[var(--accent-soft)] px-3 py-2 text-xs font-medium text-[var(--accent)]"
            >
              <span>{demoNotice}</span>
              <button
                type="button"
                onClick={() => setDemoNotice(null)}
                className="rounded border border-[var(--accent)] bg-white px-2 py-0.5 text-[11px] font-semibold"
              >
                Dismiss
              </button>
            </div>
          )}

          {sampleOutput.kind === "website" && activePage ? (
            <div className="flex flex-col gap-3">
              {sampleOutput.websitePages.length > 1 && (
                <div
                  role="group"
                  aria-label="Sample site pages"
                  className="flex flex-wrap gap-1.5"
                >
                  {sampleOutput.websitePages.map((pg) => {
                    const selected = pg.id === activePage.id;
                    return (
                      <button
                        key={pg.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setSelectedPageId(pg.id)}
                        className={`rounded-md border px-2.5 py-1 text-xs font-semibold ${
                          selected
                            ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                            : "border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--ink-primary)]"
                        }`}
                      >
                        {pg.name}
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="flex justify-center rounded-xl border border-[var(--border-default)] bg-[var(--bg-subtle)] p-2 sm:p-4">
                <div
                  className={`wireframe-frame w-full overflow-hidden rounded-xl border border-[var(--border-strong)] shadow-md transition-all ${
                    viewport === "mobile" ? "max-w-[375px]" : "max-w-full"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 border-b border-neutral-300 bg-neutral-100 px-3 py-1.5 text-[11px] text-neutral-600">
                    <span>
                      {sampleOutput.brandName} · {activePage.route}
                    </span>
                    <span>Sample Preview</span>
                  </div>
                  {activePage.sections.map((section) => (
                    <SampleWebsiteSectionView
                      key={section.id}
                      section={section}
                      theme={theme}
                      brandName={sampleOutput.brandName}
                      showBadges={showBadges}
                      pages={sampleOutput.websitePages}
                      activePageId={activePage.id}
                      onNavigate={setSelectedPageId}
                      onDemoNotice={setDemoNotice}
                    />
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {sampleOutput.documentSections.map((sec) => (
                <DocumentSectionView
                  key={sec.id}
                  section={sec}
                  showBadges={showBadges}
                />
              ))}
            </div>
          )}

          {sampleOutput.assumptionsMade.length > 0 && (
            <div className="rounded-lg border border-dashed border-[var(--unclear-border)] bg-[var(--bg-surface)] p-3.5 text-xs">
              <h3 className="m-0 mb-1.5 text-xs font-semibold text-[var(--unclear-ink)]">
                Illustrative assumptions &amp; placeholders used (not confirmed)
              </h3>
              <ul className="m-0 flex list-disc flex-col gap-1 pl-4 text-[var(--ink-secondary)]">
                {sampleOutput.assumptionsMade.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
