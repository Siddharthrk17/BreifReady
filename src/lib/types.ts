export const BRIEF_CATEGORIES = [
  "deliverables",
  "pages",
  "features",
  "content",
  "constraints",
  "deadline",
  "responsibilities",
  "definition_of_done",
] as const;

export type BriefCategory = (typeof BRIEF_CATEGORIES)[number];

export const CATEGORY_LABELS: Record<BriefCategory, string> = {
  deliverables: "Deliverables",
  pages: "Pages",
  features: "Features",
  content: "Content",
  constraints: "Constraints",
  deadline: "Deadline",
  responsibilities: "Responsibilities",
  definition_of_done: "Definition of done",
};

export const CATEGORY_DESCRIPTIONS: Record<BriefCategory, string> = {
  deliverables: "Concrete outputs or files to be handed over",
  pages: "Named screens, views, or site pages",
  features: "Functional behaviors, integrations, or interactive tools",
  content: "Copy, photography, branding, or assets and who provides them",
  constraints: "Budget, platform, accessibility, browser, legal, or tech limits",
  deadline: "Launch date, milestones, or review windows",
  responsibilities: "Who owns design, build, content, hosting, or approvals",
  definition_of_done: "How both sides agree the project is complete and accepted",
};

export const ITEM_STATUSES = ["confirmed", "unclear", "missing"] as const;
export type ItemStatus = (typeof ITEM_STATUSES)[number];

export const STATUS_LABELS: Record<ItemStatus, string> = {
  confirmed: "Confirmed",
  unclear: "Unclear",
  missing: "Missing",
};

export const QUESTION_PRIORITIES = ["blocking", "non_blocking"] as const;
export type QuestionPriority = (typeof QUESTION_PRIORITIES)[number];

export const PRIORITY_LABELS: Record<QuestionPriority, string> = {
  blocking: "Blocking",
  non_blocking: "Non-blocking",
};

export type QuoteVerificationState =
  | "verified"
  | "failed"
  | "not_applicable";

export interface QuoteVerification {
  status: QuoteVerificationState;
  startIndex: number | null;
  endIndex: number | null;
  matchedText: string | null;
  reason: string | null;
}

export interface SourceDocument {
  id: string;
  label: string;
  kind: "request" | "reply";
  text: string;
  createdAt: string;
}

export interface BriefItem {
  id: string;
  category: BriefCategory;
  title: string;
  value: string;
  status: ItemStatus;
  quote: string | null;
  sourceId: string | null;
  sourceLabel: string | null;
  note: string | null;
  quoteVerification: QuoteVerification;
  manuallyEdited: boolean;
  checklistDone: boolean;
}

export interface ClientQuestion {
  id: string;
  question: string;
  priority: QuestionPriority;
  reason: string;
  relatedItemIds: string[];
  resolved: boolean;
  manuallyEdited: boolean;
}

export interface BriefDraftSections {
  projectOverview: string;
  deliverables: string;
  pages: string;
  features: string;
  content: string;
  constraints: string;
  deadline: string;
  responsibilities: string;
  definitionOfDone: string;
}

export type BriefSectionKey = keyof BriefDraftSections;

export const BRIEF_SECTION_LABELS: Record<BriefSectionKey, string> = {
  projectOverview: "Project overview",
  deliverables: "Deliverables",
  pages: "Pages",
  features: "Features",
  content: "Content",
  constraints: "Constraints",
  deadline: "Deadline",
  responsibilities: "Responsibilities",
  definitionOfDone: "Definition of done",
};

export interface BriefDraft {
  sections: BriefDraftSections;
  manuallyEditedKeys: BriefSectionKey[];
}

export interface InputAssessment {
  kind: "project_request" | "non_project" | "too_short";
  isWebsiteProject: boolean;
  message: string;
}

export type ChangeDecision = "pending" | "accepted" | "rejected";

export interface ProposedItemSnapshot {
  category: BriefCategory;
  title: string;
  value: string;
  status: ItemStatus;
  quote: string | null;
  sourceId: string | null;
  sourceLabel: string | null;
  note: string | null;
  quoteVerification: QuoteVerification;
}

export interface ProposedItemChange {
  id: string;
  kind: "update" | "add";
  targetItemId: string | null;
  before: ProposedItemSnapshot | null;
  after: ProposedItemSnapshot;
  reason: string;
  isManualTarget: boolean;
  decision: ChangeDecision;
}

export interface ProposedQuestionChange {
  id: string;
  kind: "add" | "resolve";
  targetQuestionId: string | null;
  question: string | null;
  priority: QuestionPriority | null;
  reason: string;
  relatedItemIds: string[];
  sourceId: string;
  sourceLabel: string;
  quote: string | null;
  quoteVerification: QuoteVerification;
  isManualTarget: boolean;
  decision: ChangeDecision;
}

export interface PendingReplyBatch {
  id: string;
  sourceId: string;
  sourceLabel: string;
  createdAt: string;
  summary: string;
  itemChanges: ProposedItemChange[];
  questionChanges: ProposedQuestionChange[];
}

// --- Step 4: Draft layout preview types ---

export const PREVIEW_SECTION_TYPES = [
  "header",
  "hero",
  "features",
  "gallery",
  "product_grid",
  "pricing",
  "testimonials",
  "content_block",
  "faq",
  "cta",
  "form",
  "map_location",
  "booking",
  "footer",
] as const;

export type PreviewSectionType = (typeof PREVIEW_SECTION_TYPES)[number];

export const PREVIEW_SECTION_LABELS: Record<PreviewSectionType, string> = {
  header: "Header & navigation",
  hero: "Hero",
  features: "Features / services",
  gallery: "Image gallery",
  product_grid: "Product grid",
  pricing: "Pricing",
  testimonials: "Testimonials",
  content_block: "Content block",
  faq: "FAQ",
  cta: "Call to action",
  form: "Form",
  map_location: "Location & hours",
  booking: "Booking inquiry",
  footer: "Footer",
};

export const PREVIEW_SECTION_STATUSES = [
  "confirmed",
  "suggested",
  "unclear",
] as const;
export type PreviewSectionStatus = (typeof PREVIEW_SECTION_STATUSES)[number];

export interface PreviewField {
  label: string;
  isConfirmed: boolean;
  confirmedText: string | null;
}

export interface PreviewSection {
  id: string;
  type: PreviewSectionType;
  label: string;
  status: PreviewSectionStatus;
  quote: string | null;
  sourceId: string | null;
  sourceLabel: string | null;
  quoteVerification: QuoteVerification;
  relatedItemIds: string[];
  fields: PreviewField[];
  userDecision: "none" | "kept" | "removed";
  questionId: string | null;
}

export interface PreviewPage {
  id: string;
  name: string;
  route: string;
  sections: PreviewSection[];
}

export interface DraftLayoutPreview {
  canPreview: boolean;
  reasonIfNoPreview: string | null;
  pages: PreviewPage[];
  generatedAt: string;
  briefFingerprint: string;
}

// --- Step 5 (Stretch): Contradiction detection types ---

export interface ContradictionQuote {
  text: string;
  sourceId: string;
  sourceLabel: string;
  quoteVerification: QuoteVerification;
}

export interface ContradictionResolution {
  chosen: "a" | "b";
  summary: string;
  resolvedAt: string;
}

export interface Contradiction {
  id: string;
  topic: string;
  explanation: string;
  relatedItemIds: string[];
  quoteA: ContradictionQuote;
  quoteB: ContradictionQuote;
  questionId: string | null;
  status: "open" | "resolved";
  resolution: ContradictionResolution | null;
}

export interface MockupImageResult {
  dataUrl: string;
  mimeType: string;
  engine: "quiver-svg" | "gemini-image" | "structured-svg";
  model: string;
  viewport: "desktop" | "mobile";
  note: string;
  generatedAt: string;
}

export interface BriefSession {
  version: 1;
  createdAt: string;
  updatedAt: string;
  modelUsed: string;
  inputAssessment: InputAssessment;
  sources: SourceDocument[];
  items: BriefItem[];
  questions: ClientQuestion[];
  brief: BriefDraft;
  pendingChanges: PendingReplyBatch[];
  preview: DraftLayoutPreview | null;
  contradictions: Contradiction[];
  sampleOutput: SampleOutput | null;
  mockupImage: MockupImageResult | null;
}

// --- Sample deliverable output (safe structured JSON rendered via React) ---

export const SAMPLE_STYLE_PRESETS = [
  "editorial_warm",
  "artisan_earthy",
  "modern_minimal",
  "crisp_studio",
] as const;

export type SampleStylePreset = (typeof SAMPLE_STYLE_PRESETS)[number];

export interface SampleCardItem {
  title: string;
  subtitle: string | null;
  meta: string | null;
  description: string | null;
  isPlaceholder: boolean;
}

export interface SampleWebsiteSection {
  id: string;
  type: PreviewSectionType;
  heading: string;
  subheading: string | null;
  body: string | null;
  ctaLabel: string | null;
  isPlaceholder: boolean;
  cards: SampleCardItem[];
}

export interface SampleWebsitePage {
  id: string;
  name: string;
  route: string;
  sections: SampleWebsiteSection[];
}

export interface SampleDocumentSection {
  id: string;
  heading: string;
  contentType: "prose" | "bullets" | "checklist" | "table" | "code_outline";
  isPlaceholder: boolean;
  body: string | null;
  items: string[];
  rows: { col1: string; col2: string; col3: string | null }[];
}

export interface SampleOutput {
  kind: "website" | "document";
  title: string;
  brandName: string;
  summary: string;
  stylePreset: SampleStylePreset;
  assumptionsMade: string[];
  websitePages: SampleWebsitePage[];
  documentSections: SampleDocumentSection[];
  generatedAt: string;
  briefFingerprint: string;
}

export const INPUT_LIMITS = {
  MIN_CHARS: 20,
  REPLY_MIN_CHARS: 10,
  MAX_CHARS: 20000,
} as const;
