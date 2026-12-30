"use client";

import {
  AlertTriangle,
  ClipboardList,
  FileCheck2,
  GitCompareArrows,
  HelpCircle,
  LayoutTemplate,
  MessageSquarePlus,
  RotateCcw,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { syncBriefSectionsPreservingManual } from "@/lib/brief-builder";
import {
  enforceContradictionsOnItemsAndQuestions,
  getOpenConflictItemIds,
  reopenContradiction,
  resolveContradiction,
} from "@/lib/contradictions";
import {
  applySectionKeep,
  applySectionRemove,
  applySectionRestore,
  computeBriefFingerprint,
  syncPreviewWithBriefItems,
} from "@/lib/preview-sync";
import {
  verifyItemAgainstSources,
  verifyItemsAgainstSources,
} from "@/lib/quote-verifier";
import {
  acceptAllSafeChanges,
  applyItemChangeDecision,
  applyQuestionChangeDecision,
  rejectAllPendingChanges,
} from "@/lib/reply-merge";
import { clearSession, loadSession, saveSession } from "@/lib/storage";
import type {
  BriefCategory,
  BriefItem,
  BriefSectionKey,
  BriefSession,
  ChangeDecision,
  ClientQuestion,
  Contradiction,
  DraftLayoutPreview,
  MockupImageResult,
  PendingReplyBatch,
  SampleOutput,
  SourceDocument,
} from "@/lib/types";
import { BriefTab } from "./BriefTab";
import { ClearDataDialog } from "./ClearDataDialog";
import { ConflictsTab } from "./ConflictsTab";
import { ItemsTab } from "./ItemsTab";
import { LanguageControls } from "./LanguageControls";
import { useLanguage } from "./LanguageProvider";
import { PendingChangesPanel } from "./PendingChangesPanel";
import { PreviewTab } from "./PreviewTab";
import { PrivacyNotice } from "./PrivacyNotice";
import { QuestionsTab } from "./QuestionsTab";
import { ReplyModal } from "./ReplyModal";
import { RequestIntake } from "./RequestIntake";
import { SampleOutputTab } from "./SampleOutputTab";
import { SourcePane, type SourceHighlight } from "./SourcePane";

type ActiveTab =
  | "items"
  | "brief"
  | "questions"
  | "preview"
  | "sample"
  | "conflicts";

const TABS: { id: ActiveTab; label: string; icon: typeof ClipboardList }[] = [
  { id: "items", label: "Review items", icon: ClipboardList },
  { id: "brief", label: "Brief & checklist", icon: FileCheck2 },
  { id: "questions", label: "Client questions", icon: HelpCircle },
  { id: "preview", label: "Wireframe", icon: LayoutTemplate },
  { id: "sample", label: "Sample output", icon: Sparkles },
  { id: "conflicts", label: "Conflicts", icon: GitCompareArrows },
];

export function BriefReadyApp() {
  const { messages, outputLanguage, translationError } = useLanguage();
  const [hydrated, setHydrated] = useState(false);
  const [session, setSession] = useState<BriefSession | null>(null);
  const [lastSubmittedText, setLastSubmittedText] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyzeError, setAnalyzeError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>("items");
  const [itemStatusFilter, setItemStatusFilter] = useState<
    "all" | "confirmed" | "unclear" | "missing" | "unverified" | "conflicts"
  >("all");
  const [activeSourceId, setActiveSourceId] = useState("request");
  const [activeHighlight, setActiveHighlight] =
    useState<SourceHighlight | null>(null);
  const [clearDialogOpen, setClearDialogOpen] = useState(false);
  const [replyModalOpen, setReplyModalOpen] = useState(false);
  const [isCheckingReply, setIsCheckingReply] = useState(false);
  const [replyError, setReplyError] = useState<string | null>(null);
  const [isGeneratingPreview, setIsGeneratingPreview] = useState(false);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [isGeneratingSample, setIsGeneratingSample] = useState(false);
  const [sampleError, setSampleError] = useState<string | null>(null);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [imageError, setImageError] = useState<string | null>(null);
  const lastAutoPreviewFpRef = useRef<string | null>(null);
  const tabRefs = useRef<Partial<Record<ActiveTab, HTMLButtonElement | null>>>(
    {}
  );

  useEffect(() => {
    const saved = loadSession();
    if (saved) {
      const reVerifiedItems = verifyItemsAgainstSources(
        saved.items,
        saved.sources
      );
      const contradictions = saved.contradictions ?? [];
      const enforced = enforceContradictionsOnItemsAndQuestions(
        reVerifiedItems,
        saved.questions,
        contradictions
      );
      setSession({
        ...saved,
        items: enforced.items,
        questions: enforced.questions,
        contradictions: enforced.contradictions,
        brief: syncBriefSectionsPreservingManual(saved.brief, enforced.items),
        pendingChanges: saved.pendingChanges ?? [],
        preview: syncPreviewWithBriefItems(
          saved.preview ?? null,
          enforced.items
        ),
        sampleOutput: saved.sampleOutput ?? null,
        mockupImage: saved.mockupImage ?? null,
      });
      setActiveSourceId(saved.sources[0]?.id ?? "request");
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    if (session) {
      saveSession(session);
    }
  }, [session, hydrated]);

  const currentFingerprint = useMemo(() => {
    if (!session) return "";
    return computeBriefFingerprint(
      session.items,
      session.brief,
      session.inputAssessment.isWebsiteProject
    );
  }, [session]);

  const conflictItemIds = useMemo(() => {
    if (!session) return new Set<string>();
    return getOpenConflictItemIds(session.contradictions);
  }, [session]);

  const updateSession = useCallback(
    (updater: (prev: BriefSession) => BriefSession) => {
      setSession((prev) => {
        if (!prev) return prev;
        const next = updater(prev);
        return { ...next, updatedAt: new Date().toISOString() };
      });
    },
    []
  );

  const runGeneratePreview = useCallback(async () => {
    if (!session) return;
    const fp = computeBriefFingerprint(
      session.items,
      session.brief,
      session.inputAssessment.isWebsiteProject
    );
    lastAutoPreviewFpRef.current = fp;
    setIsGeneratingPreview(true);
    setPreviewError(null);

    try {
      const response = await fetch("/api/preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          isWebsiteProject: session.inputAssessment.isWebsiteProject,
          briefFingerprint: fp,
          sources: session.sources,
          outputLanguage,
          items: session.items.map((item) => ({
            id: item.id,
            category: item.category,
            title: item.title,
            value: item.value,
            status: item.status,
            quote: item.quote,
            sourceLabel: item.sourceLabel,
            manuallyEdited: item.manuallyEdited,
          })),
        }),
      });

      const payload = (await response.json().catch(() => null)) as {
        preview?: DraftLayoutPreview;
        error?: string;
      } | null;

      if (!response.ok || !payload?.preview) {
        setPreviewError(
          payload?.error ??
            "Could not build the draft layout preview. Please try again."
        );
        return;
      }

      updateSession((prev) => ({
        ...prev,
        preview: payload.preview!,
      }));
    } catch {
      setPreviewError(
        "Network error while generating the draft layout preview."
      );
    } finally {
      setIsGeneratingPreview(false);
    }
  }, [session, updateSession, outputLanguage]);

  const runGenerateSample = useCallback(async () => {
    if (!session) return;
    const fp = computeBriefFingerprint(
      session.items,
      session.brief,
      session.inputAssessment.isWebsiteProject
    );
    setIsGeneratingSample(true);
    setSampleError(null);

    try {
      const response = await fetch("/api/sample-output", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          isWebsiteProject: session.inputAssessment.isWebsiteProject,
          briefFingerprint: fp,
          sources: session.sources,
          outputLanguage,
          items: session.items.map((item) => ({
            id: item.id,
            category: item.category,
            title: item.title,
            value: item.value,
            status: item.status,
            quote: item.quote,
            sourceLabel: item.sourceLabel,
            manuallyEdited: item.manuallyEdited,
          })),
        }),
      });

      const payload = (await response.json().catch(() => null)) as {
        sampleOutput?: SampleOutput;
        error?: string;
      } | null;

      if (!response.ok || !payload?.sampleOutput) {
        setSampleError(
          payload?.error ??
            "Could not generate the sample output. Please try again."
        );
        return;
      }

      updateSession((prev) => ({
        ...prev,
        sampleOutput: payload.sampleOutput!,
      }));
    } catch {
      setSampleError("Network error while generating the sample output.");
    } finally {
      setIsGeneratingSample(false);
    }
  }, [session, updateSession, outputLanguage]);

  const runGenerateMockupImage = useCallback(
    async (viewport: "desktop" | "mobile") => {
      if (!session) return;
      setIsGeneratingImage(true);
      setImageError(null);
      try {
        const response = await fetch("/api/mockup-image", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            viewport,
            outputLanguage,
            sources: session.sources,
            items: session.items.map((item) => ({
              id: item.id,
              category: item.category,
              title: item.title,
              value: item.value,
              status: item.status,
              quote: item.quote,
              sourceLabel: item.sourceLabel,
              manuallyEdited: item.manuallyEdited,
            })),
          }),
        });

        const payload = (await response.json().catch(() => null)) as {
          image?: MockupImageResult;
          error?: string;
        } | null;

        if (!response.ok || !payload?.image) {
          setImageError(
            payload?.error ?? "Could not generate the layout mockup image."
          );
          return;
        }

        updateSession((prev) => ({
          ...prev,
          mockupImage: payload.image!,
        }));
      } catch {
        setImageError("Network error while generating the mockup image.");
      } finally {
        setIsGeneratingImage(false);
      }
    },
    [session, updateSession, outputLanguage]
  );

  useEffect(() => {
    if (!session || activeTab !== "preview" || isGeneratingPreview) return;
    const needsGeneration =
      session.preview === null ||
      session.preview.briefFingerprint !== currentFingerprint;
    if (needsGeneration && lastAutoPreviewFpRef.current !== currentFingerprint) {
      void runGeneratePreview();
    }
  }, [
    session,
    activeTab,
    currentFingerprint,
    isGeneratingPreview,
    runGeneratePreview,
  ]);

  async function runAnalyze(text: string) {
    setLastSubmittedText(text);
    setIsAnalyzing(true);
    setAnalyzeError(null);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, outputLanguage }),
      });

      const payload = (await response.json().catch(() => null)) as {
        session?: BriefSession;
        error?: string;
      } | null;

      if (!response.ok || !payload?.session) {
        setAnalyzeError(
          payload?.error ??
            "Could not analyze this request. Please check your connection and try again."
        );
        return;
      }

      if (payload.session.inputAssessment.kind !== "project_request") {
        setAnalyzeError(payload.session.inputAssessment.message);
        return;
      }

      lastAutoPreviewFpRef.current = null;
      setSession(payload.session);
      setActiveSourceId(payload.session.sources[0]?.id ?? "request");
      setActiveHighlight(null);
      setPreviewError(null);
      setSampleError(null);
      setActiveTab("items");
    } catch {
      setAnalyzeError(
        "Network error while contacting the server. Please try again."
      );
    } finally {
      setIsAnalyzing(false);
    }
  }

  async function runReplySubmit(replyText: string) {
    if (!session) return;
    setIsCheckingReply(true);
    setReplyError(null);

    try {
      const response = await fetch("/api/reply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          replyText,
          sources: session.sources,
          outputLanguage,
          items: session.items.map((item) => ({
            id: item.id,
            category: item.category,
            title: item.title,
            value: item.value,
            status: item.status,
            quote: item.quote,
            sourceLabel: item.sourceLabel,
            manuallyEdited: item.manuallyEdited,
          })),
          questions: session.questions.map((q) => ({
            id: q.id,
            question: q.question,
            priority: q.priority,
            resolved: q.resolved,
          })),
        }),
      });

      const payload = (await response.json().catch(() => null)) as {
        source?: SourceDocument;
        batch?: PendingReplyBatch;
        contradictions?: Contradiction[];
        error?: string;
      } | null;

      if (!response.ok || !payload?.source || !payload.batch) {
        setReplyError(
          payload?.error ??
            "Could not process the client reply. Please try again."
        );
        return;
      }

      const { source, batch, contradictions = [] } = payload;
      updateSession((prev) => {
        const mergedContradictions = [...contradictions, ...prev.contradictions];
        const enforced = enforceContradictionsOnItemsAndQuestions(
          prev.items,
          prev.questions,
          mergedContradictions
        );
        return {
          ...prev,
          sources: [...prev.sources, source],
          pendingChanges: [batch, ...prev.pendingChanges],
          contradictions: enforced.contradictions,
          items: enforced.items,
          questions: enforced.questions,
          brief: syncBriefSectionsPreservingManual(prev.brief, enforced.items),
          preview: syncPreviewWithBriefItems(prev.preview, enforced.items),
        };
      });
      setActiveSourceId(source.id);
      setReplyModalOpen(false);
    } catch {
      setReplyError(
        "Network error while contacting the server. Please try again."
      );
    } finally {
      setIsCheckingReply(false);
    }
  }

  function handleHighlight(highlight: SourceHighlight) {
    setActiveSourceId(highlight.sourceId);
    setActiveHighlight(highlight);
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      document
        .getElementById("source-pane")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function handleUpdateItem(id: string, patch: Partial<BriefItem>) {
    const onlyChecklist =
      Object.keys(patch).length === 1 && "checklistDone" in patch;

    updateSession((prev) => {
      const nextItems = prev.items.map((item) => {
        if (item.id !== id) return item;
        const updated: BriefItem = {
          ...item,
          ...patch,
          manuallyEdited: onlyChecklist ? item.manuallyEdited : true,
        };
        if ("status" in patch || "quote" in patch || "sourceId" in patch) {
          return verifyItemAgainstSources(updated, prev.sources);
        }
        return updated;
      });
      return {
        ...prev,
        items: nextItems,
        brief: syncBriefSectionsPreservingManual(prev.brief, nextItems),
        preview: syncPreviewWithBriefItems(prev.preview, nextItems),
      };
    });
  }

  function handleAddItem(category: BriefCategory) {
    const newId = `item-manual-${Date.now()}`;
    const newItem: BriefItem = {
      id: newId,
      category,
      title: "New item",
      value: "To be confirmed",
      status: "missing",
      quote: null,
      sourceId: null,
      sourceLabel: null,
      note: null,
      quoteVerification: {
        status: "not_applicable",
        startIndex: null,
        endIndex: null,
        matchedText: null,
        reason: null,
      },
      manuallyEdited: true,
      checklistDone: false,
    };
    updateSession((prev) => {
      const nextItems = [...prev.items, newItem];
      return {
        ...prev,
        items: nextItems,
        brief: syncBriefSectionsPreservingManual(prev.brief, nextItems),
      };
    });
  }

  function handleDeleteItem(id: string) {
    updateSession((prev) => {
      const nextItems = prev.items.filter((item) => item.id !== id);
      return {
        ...prev,
        items: nextItems,
        brief: syncBriefSectionsPreservingManual(prev.brief, nextItems),
        preview: syncPreviewWithBriefItems(prev.preview, nextItems),
      };
    });
  }

  function handleUpdateBriefSection(key: BriefSectionKey, value: string) {
    updateSession((prev) => {
      const editedKeys = prev.brief.manuallyEditedKeys.includes(key)
        ? prev.brief.manuallyEditedKeys
        : [...prev.brief.manuallyEditedKeys, key];
      return {
        ...prev,
        brief: {
          sections: { ...prev.brief.sections, [key]: value },
          manuallyEditedKeys: editedKeys,
        },
      };
    });
  }

  function handleResetBriefSection(key: BriefSectionKey) {
    updateSession((prev) => {
      const editedKeys = prev.brief.manuallyEditedKeys.filter((k) => k !== key);
      const nextDraft = { ...prev.brief, manuallyEditedKeys: editedKeys };
      return {
        ...prev,
        brief: syncBriefSectionsPreservingManual(nextDraft, prev.items),
      };
    });
  }

  function handleUpdateQuestion(id: string, patch: Partial<ClientQuestion>) {
    updateSession((prev) => ({
      ...prev,
      questions: prev.questions.map((q) =>
        q.id === id
          ? {
              ...q,
              ...patch,
              manuallyEdited:
                Object.keys(patch).length === 1 && "resolved" in patch
                  ? q.manuallyEdited
                  : true,
            }
          : q
      ),
    }));
  }

  function handleAddQuestion() {
    const newQ: ClientQuestion = {
      id: `q-manual-${Date.now()}`,
      question: "New question for the client",
      priority: "blocking",
      reason: "Clarifies scope before finalising the brief.",
      relatedItemIds: [],
      resolved: false,
      manuallyEdited: true,
    };
    updateSession((prev) => ({
      ...prev,
      questions: [newQ, ...prev.questions],
    }));
  }

  function handleDeleteQuestion(id: string) {
    updateSession((prev) => ({
      ...prev,
      questions: prev.questions.filter((q) => q.id !== id),
    }));
  }

  function handleClearConfirm() {
    clearSession();
    lastAutoPreviewFpRef.current = null;
    setSession(null);
    setAnalyzeError(null);
    setReplyError(null);
    setPreviewError(null);
    setSampleError(null);
    setImageError(null);
    setLastSubmittedText("");
    setActiveHighlight(null);
    setActiveTab("items");
    setClearDialogOpen(false);
  }

  function handleTabKeyDown(e: React.KeyboardEvent, index: number) {
    let nextIndex: number | null = null;
    if (e.key === "ArrowRight") nextIndex = (index + 1) % TABS.length;
    else if (e.key === "ArrowLeft")
      nextIndex = (index - 1 + TABS.length) % TABS.length;
    else if (e.key === "Home") nextIndex = 0;
    else if (e.key === "End") nextIndex = TABS.length - 1;

    if (nextIndex !== null) {
      e.preventDefault();
      const target = TABS[nextIndex];
      if (!target) return;
      setActiveTab(target.id);
      const btn = tabRefs.current[target.id];
      btn?.focus();
      btn?.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
  }

  const unverifiedCount = session
    ? session.items.filter((i) => i.quoteVerification.status === "failed")
        .length
    : 0;
  const openConflictCount = session
    ? session.contradictions.filter((c) => c.status === "open").length
    : 0;
  const confirmedCount = session
    ? session.items.filter((i) => i.status === "confirmed").length
    : 0;
  const unclearCount = session
    ? session.items.filter((i) => i.status === "unclear").length
    : 0;
  const missingCount = session
    ? session.items.filter((i) => i.status === "missing").length
    : 0;
  const totalItemCount = session ? session.items.length : 0;
  const confirmedPct = totalItemCount
    ? Math.round((confirmedCount / totalItemCount) * 100)
    : 0;
  const unclearPct = totalItemCount
    ? Math.round((unclearCount / totalItemCount) * 100)
    : 0;
  const nextReplyNumber = session
    ? session.sources.filter((s) => s.kind === "reply").length + 1
    : 1;

  return (
    <div className="flex min-h-[100dvh] flex-col bg-[var(--bg-canvas)]">
      <header className="sticky top-0 z-30 border-b border-[var(--border-default)] bg-[var(--bg-elevated)] backdrop-blur-md">
        <div className="mx-auto flex max-w-[90rem] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <svg
              aria-hidden="true"
              viewBox="0 0 28 28"
              className="size-7 shrink-0"
              fill="none"
            >
              <defs>
                <linearGradient id="br-logo-grad" x1="0" y1="0" x2="28" y2="28" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#111827" />
                  <stop offset="100%" stopColor="#3730A3" />
                </linearGradient>
              </defs>
              <rect
                x="1"
                y="1"
                width="26"
                height="26"
                rx="7"
                fill="url(#br-logo-grad)"
              />
              <path
                d="M8 9h12M8 14h8M8 19h5"
                stroke="#fff"
                strokeWidth="2.1"
                strokeLinecap="round"
              />
              <path
                d="M17 18.5l2 2 4-4"
                stroke="#C7D2FE"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <div className="flex items-baseline gap-2.5">
              <span className="text-[0.9375rem] font-semibold tracking-[-0.02em] text-[var(--ink-primary)]">
                BriefReady
              </span>
              <span className="hidden text-xs text-[var(--ink-muted)] sm:inline">
                {messages.savedLocally}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <LanguageControls />
            {session && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setReplyError(null);
                    setReplyModalOpen(true);
                  }}
                  className="btn-primary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium"
                >
                  <MessageSquarePlus aria-hidden="true" className="size-3.5" />
                  <span>{messages.pasteClientReply}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setClearDialogOpen(true)}
                  className="btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium"
                >
                  <RotateCcw aria-hidden="true" className="size-3.5" />
                  <span>{messages.newRequest}</span>
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => setClearDialogOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-transparent bg-transparent px-2.5 py-1.5 text-xs font-medium text-[var(--ink-muted)] hover:border-[var(--danger-border)]/35 hover:bg-[var(--danger-bg)] hover:text-[var(--danger-ink)]"
            >
              <Trash2 aria-hidden="true" className="size-3.5" />
              <span>{messages.clearData}</span>
            </button>
          </div>
        </div>
        {translationError && (
          <div
            role="status"
            className="border-t border-[var(--unclear-border)]/40 bg-[var(--unclear-bg)] px-4 py-1.5 text-center text-xs text-[var(--unclear-ink)]"
          >
            {translationError}
          </div>
        )}
      </header>

      <main id="main-content" tabIndex={-1} className="flex-1">
        {!hydrated ? (
          <div className="mx-auto max-w-4xl px-4 py-16 text-center text-sm text-[var(--ink-muted)]">
            Loading workspace…
          </div>
        ) : !session ? (
          <RequestIntake
            initialText={lastSubmittedText}
            isLoading={isAnalyzing}
            error={analyzeError}
            onSubmit={runAnalyze}
            onRetry={
              lastSubmittedText ? () => runAnalyze(lastSubmittedText) : undefined
            }
          />
        ) : (
          <div className="workspace-aura mx-auto flex w-full max-w-[90rem] flex-col gap-5 px-4 py-6 sm:px-6">
            <div className="card-surface flex flex-col gap-3.5 rounded-2xl p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h1 className="m-0 text-xl font-semibold tracking-[-0.02em] text-[var(--ink-primary)]">
                    Project brief review
                  </h1>
                  <p className="mt-0.5 mb-0 text-xs text-[var(--ink-muted)]">
                    Model: {session.modelUsed} · {totalItemCount} extracted item
                    {totalItemCount === 1 ? "" : "s"} ·{" "}
                    <span className="font-medium text-[var(--ink-secondary)]">
                      {confirmedPct}% confirmed
                    </span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setItemStatusFilter("confirmed");
                      setActiveTab("items");
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--confirmed-border)]/45 bg-[var(--confirmed-bg)] px-2.5 py-1 text-xs font-medium text-[var(--confirmed-ink)] hover:border-[var(--confirmed-border)]"
                  >
                    <span className="size-1.5 rounded-full bg-[var(--confirmed-border)]" aria-hidden="true" />
                    <span className="tabular-nums">{confirmedCount} confirmed</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setItemStatusFilter("unclear");
                      setActiveTab("items");
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-[var(--unclear-border)]/65 bg-[var(--unclear-bg)] px-2.5 py-1 text-xs font-medium text-[var(--unclear-ink)] hover:border-[var(--unclear-border)]"
                  >
                    <span className="size-1.5 rounded-full bg-[var(--unclear-border)]" aria-hidden="true" />
                    <span className="tabular-nums">{unclearCount} unclear</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setItemStatusFilter("missing");
                      setActiveTab("items");
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-dotted border-[var(--missing-border)]/75 bg-[var(--missing-bg)] px-2.5 py-1 text-xs font-medium text-[var(--missing-ink)] hover:border-[var(--missing-border)]"
                  >
                    <span className="size-1.5 rounded-full bg-[var(--missing-border)]" aria-hidden="true" />
                    <span className="tabular-nums">{missingCount} missing</span>
                  </button>
                  {openConflictCount > 0 && (
                    <button
                      type="button"
                      onClick={() => setActiveTab("conflicts")}
                      className="inline-flex items-center gap-1.5 rounded-full border border-double border-[var(--danger-border)] bg-[var(--danger-bg)] px-2.5 py-1 text-xs font-semibold text-[var(--danger-ink)] hover:opacity-90"
                    >
                      <GitCompareArrows aria-hidden="true" className="size-3.5" />
                      <span className="tabular-nums">
                        {openConflictCount} conflict
                        {openConflictCount === 1 ? "" : "s"}
                      </span>
                    </button>
                  )}
                  {unverifiedCount > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setItemStatusFilter("unverified");
                        setActiveTab("items");
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-[var(--danger-border)] bg-[var(--danger-bg)] px-2.5 py-1 text-xs font-semibold text-[var(--danger-ink)] hover:opacity-90"
                    >
                      <AlertTriangle aria-hidden="true" className="size-3.5" />
                      <span className="tabular-nums">
                        {unverifiedCount} unverified
                      </span>
                    </button>
                  )}
                </div>
              </div>

              {totalItemCount > 0 && (
                <div
                  role="img"
                  aria-label={`Brief completeness: ${confirmedCount} confirmed, ${unclearCount} unclear, ${missingCount} missing`}
                  className="flex h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]"
                >
                  {confirmedCount > 0 && (
                    <div
                      className="h-full bg-[var(--confirmed-border)] transition-[width] duration-300 ease-out"
                      style={{ width: `${confirmedPct}%` }}
                    />
                  )}
                  {unclearCount > 0 && (
                    <div
                      className="h-full bg-[var(--unclear-border)]/75 transition-[width] duration-300 ease-out"
                      style={{ width: `${unclearPct}%` }}
                    />
                  )}
                </div>
              )}

              <PrivacyNotice compact />
            </div>

            <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(300px,37%)_minmax(0,1fr)]">
              <SourcePane
                sources={session.sources}
                activeSourceId={activeSourceId}
                onSelectSource={setActiveSourceId}
                highlight={activeHighlight}
                onClearHighlight={() => setActiveHighlight(null)}
                onAddReply={() => {
                  setReplyError(null);
                  setReplyModalOpen(true);
                }}
              />

              <section
                aria-label="Brief workspace"
                className="flex min-w-0 flex-col gap-4"
              >
                {session.pendingChanges.length > 0 && (
                  <PendingChangesPanel
                    batches={session.pendingChanges}
                    onItemDecision={(
                      batchId: string,
                      changeId: string,
                      decision: Exclude<ChangeDecision, "pending">
                    ) =>
                      updateSession((prev) => {
                        const updated = applyItemChangeDecision(
                          prev,
                          batchId,
                          changeId,
                          decision
                        );
                        const enforced = enforceContradictionsOnItemsAndQuestions(
                          updated.items,
                          updated.questions,
                          updated.contradictions
                        );
                        return {
                          ...updated,
                          items: enforced.items,
                          questions: enforced.questions,
                          contradictions: enforced.contradictions,
                          brief: syncBriefSectionsPreservingManual(
                            updated.brief,
                            enforced.items
                          ),
                          preview: syncPreviewWithBriefItems(
                            updated.preview,
                            enforced.items
                          ),
                        };
                      })
                    }
                    onQuestionDecision={(
                      batchId: string,
                      qChangeId: string,
                      decision: Exclude<ChangeDecision, "pending">
                    ) =>
                      updateSession((prev) =>
                        applyQuestionChangeDecision(
                          prev,
                          batchId,
                          qChangeId,
                          decision
                        )
                      )
                    }
                    onAcceptAllSafe={(batchId) =>
                      updateSession((prev) => {
                        const updated = acceptAllSafeChanges(prev, batchId);
                        const enforced = enforceContradictionsOnItemsAndQuestions(
                          updated.items,
                          updated.questions,
                          updated.contradictions
                        );
                        return {
                          ...updated,
                          items: enforced.items,
                          questions: enforced.questions,
                          contradictions: enforced.contradictions,
                          brief: syncBriefSectionsPreservingManual(
                            updated.brief,
                            enforced.items
                          ),
                          preview: syncPreviewWithBriefItems(
                            updated.preview,
                            enforced.items
                          ),
                        };
                      })
                    }
                    onRejectAllPending={(batchId) =>
                      updateSession((prev) =>
                        rejectAllPendingChanges(prev, batchId)
                      )
                    }
                    onDismissBatch={(batchId) =>
                      updateSession((prev) => ({
                        ...prev,
                        pendingChanges: prev.pendingChanges.filter(
                          (b) => b.id !== batchId
                        ),
                      }))
                    }
                    onHighlight={handleHighlight}
                  />
                )}

                <div>
                  <div
                    role="tablist"
                    aria-label="Brief review sections"
                    className="tablist-scroll gap-1 border-b border-[var(--border-default)]"
                  >
                    {TABS.map((tab, idx) => {
                      const selected = activeTab === tab.id;
                      const Icon = tab.icon;
                      const badgeCount =
                        tab.id === "items"
                          ? session.items.length
                          : tab.id === "questions"
                          ? session.questions.filter((q) => !q.resolved).length
                          : tab.id === "conflicts"
                          ? openConflictCount
                          : null;

                      return (
                        <button
                          key={tab.id}
                          ref={(el) => {
                            tabRefs.current[tab.id] = el;
                          }}
                          type="button"
                          role="tab"
                          id={`tab-${tab.id}`}
                          aria-selected={selected}
                          tabIndex={selected ? 0 : -1}
                          onClick={() => {
                            setActiveTab(tab.id);
                            tabRefs.current[tab.id]?.scrollIntoView({
                              block: "nearest",
                              inline: "nearest",
                            });
                          }}
                          onKeyDown={(e) => handleTabKeyDown(e, idx)}
                          className={`tab-button inline-flex items-center gap-1.5 px-3.5 py-2.5 text-sm font-medium ${
                            selected
                              ? "text-[var(--ink-primary)]"
                              : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                          }`}
                        >
                          <Icon
                            aria-hidden="true"
                            className={`size-4 shrink-0 ${
                              selected ? "text-[var(--accent-indigo)]" : ""
                            }`}
                          />
                          <span>
                            {tab.id === "items"
                              ? messages.tabItems
                              : tab.id === "brief"
                              ? messages.tabBrief
                              : tab.id === "questions"
                              ? messages.tabQuestions
                              : tab.id === "preview"
                              ? messages.tabWireframe
                              : tab.id === "sample"
                              ? messages.tabSample
                              : messages.tabConflicts}
                          </span>
                          {badgeCount !== null && (
                            <span
                              className={`rounded-full px-1.5 py-0.5 text-xs tabular-nums ${
                                tab.id === "conflicts" && openConflictCount > 0
                                  ? "bg-[var(--danger-bg)] font-semibold text-[var(--danger-ink)]"
                                  : "bg-[var(--bg-subtle)] text-[var(--ink-secondary)]"
                              }`}
                            >
                              {badgeCount}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <div
                    role="tabpanel"
                    aria-labelledby="tab-items"
                    hidden={activeTab !== "items"}
                  >
                    <div className="pt-4">
                        <ItemsTab
                        items={session.items}
                        sources={session.sources}
                        conflictItemIds={conflictItemIds}
                        activeHighlight={activeHighlight}
                        statusFilter={itemStatusFilter}
                        onStatusFilterChange={setItemStatusFilter}
                        onHighlight={handleHighlight}
                        onUpdateItem={handleUpdateItem}
                        onAddItem={handleAddItem}
                        onDeleteItem={handleDeleteItem}
                      />
                    </div>
                  </div>

                  <div
                    role="tabpanel"
                    aria-labelledby="tab-brief"
                    hidden={activeTab !== "brief"}
                  >
                    <div className="pt-4">
                      <BriefTab
                        brief={session.brief}
                        items={session.items}
                        onUpdateSection={handleUpdateBriefSection}
                        onResetSection={handleResetBriefSection}
                        onToggleChecklist={(id) => {
                          const target = session.items.find((i) => i.id === id);
                          if (!target) return;
                          handleUpdateItem(id, {
                            checklistDone: !target.checklistDone,
                          });
                        }}
                        onAddDeliverable={() => {
                          handleAddItem("deliverables");
                          setActiveTab("items");
                        }}
                      />
                    </div>
                  </div>

                  <div
                    role="tabpanel"
                    aria-labelledby="tab-questions"
                    hidden={activeTab !== "questions"}
                  >
                    <div className="pt-4">
                      <QuestionsTab
                        questions={session.questions}
                        onUpdateQuestion={handleUpdateQuestion}
                        onAddQuestion={handleAddQuestion}
                        onDeleteQuestion={handleDeleteQuestion}
                      />
                    </div>
                  </div>

                  <div
                    role="tabpanel"
                    aria-labelledby="tab-preview"
                    hidden={activeTab !== "preview"}
                  >
                    <div className="pt-4">
                      <PreviewTab
                        preview={session.preview}
                        currentFingerprint={currentFingerprint}
                        isLoading={isGeneratingPreview}
                        error={previewError}
                        onGenerate={() => void runGeneratePreview()}
                        onHighlight={handleHighlight}
                        onKeepSection={(pageId, sectionId) =>
                          updateSession((prev) =>
                            applySectionKeep(prev, pageId, sectionId)
                          )
                        }
                        onRemoveSection={(pageId, sectionId) =>
                          updateSession((prev) =>
                            applySectionRemove(prev, pageId, sectionId)
                          )
                        }
                        onRestoreSection={(pageId, sectionId) =>
                          updateSession((prev) =>
                            applySectionRestore(prev, pageId, sectionId)
                          )
                        }
                      />
                    </div>
                  </div>

                  <div
                    role="tabpanel"
                    aria-labelledby="tab-sample"
                    hidden={activeTab !== "sample"}
                  >
                    <div className="pt-4">
                      <SampleOutputTab
                        sampleOutput={session.sampleOutput}
                        mockupImage={session.mockupImage}
                        currentFingerprint={currentFingerprint}
                        isWebsiteProject={
                          session.inputAssessment.isWebsiteProject
                        }
                        isLoading={isGeneratingSample}
                        error={sampleError}
                        isGeneratingImage={isGeneratingImage}
                        imageError={imageError}
                        onGenerate={() => void runGenerateSample()}
                        onGenerateImage={(vp) =>
                          void runGenerateMockupImage(vp)
                        }
                      />
                    </div>
                  </div>

                  <div
                    role="tabpanel"
                    aria-labelledby="tab-conflicts"
                    hidden={activeTab !== "conflicts"}
                  >
                    <div className="pt-4">
                      <ConflictsTab
                        contradictions={session.contradictions}
                        onResolve={(id, chosen) =>
                          updateSession((prev) =>
                            resolveContradiction(prev, id, chosen)
                          )
                        }
                        onReopen={(id) =>
                          updateSession((prev) => reopenContradiction(prev, id))
                        }
                        onHighlight={handleHighlight}
                      />
                    </div>
                  </div>
                </div>
              </section>
            </div>
          </div>
        )}
      </main>

      <ReplyModal
        open={replyModalOpen}
        nextReplyNumber={nextReplyNumber}
        isSubmitting={isCheckingReply}
        error={replyError}
        onClose={() => setReplyModalOpen(false)}
        onSubmit={runReplySubmit}
      />

      <ClearDataDialog
        open={clearDialogOpen}
        onCancel={() => setClearDialogOpen(false)}
        onConfirm={handleClearConfirm}
      />
    </div>
  );
}
