/**
 * NetraMitra — Review Types
 *
 * Types for the Human-in-the-Loop clinical review workflow.
 *
 * Three-layer model is preserved throughout:
 *   Layer 1: AI Prediction (unchanged after screening)
 *   Layer 2: Referral Recommendation (unchanged after screening)
 *   Layer 3: Human Clinical Decision (captured here)
 */

import type {
  DRLevel,
  DRClass,
  ReferralStatus,
  QualityStatus,
  QualityDetail,
} from './screening';

// ─── Review Status ─────────────────────────────────────────────────────────────

/**
 * Lifecycle status of a review case.
 * Distinct from ReviewStatus in screening.ts (PENDING/AGREED/OVERRIDDEN/…).
 * This tracks the workflow stage, not the clinical outcome.
 */
export type ReviewCaseStatus = 'PENDING' | 'IN_REVIEW' | 'COMPLETED';

// ─── Priority ─────────────────────────────────────────────────────────────────

/**
 * Demo review priority — NOT a clinically validated triage algorithm.
 * Used only to demonstrate prioritisation in the review queue.
 * Label in UI: "Demo review priority"
 */
export type ReviewPriority = 'HIGH' | 'NORMAL';

// ─── Clinical Decision ────────────────────────────────────────────────────────

/**
 * The reviewer's clinical decision.
 * NOTE: "AGREE_WITH_AI" is NOT a confirmation of AI diagnosis.
 * It records that the reviewing clinician concurs with the AI-assisted
 * screening result after their own examination.
 */
export type ClinicalDecision =
  | 'AGREE_WITH_AI'
  | 'OVERRIDE_AI'
  | 'UNABLE_TO_GRADE'
  | 'REFER_FURTHER';

export const CLINICAL_DECISION_LABELS: Record<ClinicalDecision, string> = {
  AGREE_WITH_AI: 'Agree with AI screening result',
  OVERRIDE_AI: 'Override AI — record clinician-assigned grade',
  UNABLE_TO_GRADE: 'Unable to grade — insufficient image quality',
  REFER_FURTHER: 'Refer for further specialist evaluation',
};

// ─── Clinician Grade ──────────────────────────────────────────────────────────

/**
 * The grade assigned by the reviewing clinician.
 * Distinct from `DRLevel` — includes UNGRADABLE state.
 * Never replaces the original AI prediction in the data model.
 */
export type ClinicianGrade = DRLevel | 'UNGRADABLE';

export const CLINICIAN_GRADE_OPTIONS: { value: ClinicianGrade; label: string }[] = [
  { value: 0, label: 'Level 0 — No DR' },
  { value: 1, label: 'Level 1 — Mild DR' },
  { value: 2, label: 'Level 2 — Moderate DR' },
  { value: 3, label: 'Level 3 — Severe DR' },
  { value: 4, label: 'Level 4 — Proliferative DR' },
  { value: 'UNGRADABLE', label: 'Ungradable — insufficient image quality' },
];

// ─── Audit Event ──────────────────────────────────────────────────────────────

/** A single event in the case audit trail */
export interface ReviewEvent {
  id: string;
  /** Human-readable event description */
  event: string;
  actorType: 'SYSTEM' | 'CLINICIAN' | 'OPERATOR';
  /** Actor name if known */
  actor?: string;
  timestamp: string;
}

// ─── Clinical Review Submission ───────────────────────────────────────────────

/** What the reviewer submits when completing a review */
export interface ClinicalReviewSubmission {
  /** Reviewer name (from auth context in real app; hardcoded in demo) */
  reviewer: string;
  /** The reviewer's clinical decision */
  clinicalDecision: ClinicalDecision;
  /**
   * Clinician-assigned grade.
   * Required when clinicalDecision === 'OVERRIDE_AI'.
   * Optional otherwise.
   */
  clinicianGrade?: ClinicianGrade;
  /**
   * Reviewer notes.
   * Required when clinicalDecision === 'OVERRIDE_AI'.
   */
  reviewNotes?: string;
}

// ─── Review Case ──────────────────────────────────────────────────────────────

/**
 * A screening case in the review queue.
 *
 * Carries the original AI prediction (immutable) plus
 * the human review decision (mutable, added on submission).
 *
 * The AI prediction and clinician review are always stored separately.
 */
export interface ReviewCase {
  // ── Identification ───────────────────────────────────────────────────────────
  screeningId: string;
  patientId: string;
  patientName?: string;
  eye: 'LEFT' | 'RIGHT';
  /** ISO 8601 timestamp of the original screening */
  screeningTimestamp: string;

  // ── AI Prediction (Layer 1 — immutable) ──────────────────────────────────────
  /** null for UNGRADABLE cases */
  predictedLevel: DRLevel | null;
  /** null for UNGRADABLE cases */
  predictedClass: DRClass | null;
  /** null for UNGRADABLE cases */
  confidence: number | null;

  // ── Referral Recommendation (Layer 2 — immutable) ────────────────────────────
  /** null for UNGRADABLE cases */
  referralStatus: ReferralStatus | null;

  // ── Image Quality ─────────────────────────────────────────────────────────────
  qualityStatus: QualityStatus;
  qualityScore?: number;
  wasEnhanced: boolean;
  qualityDetail?: QualityDetail;

  // ── Images ────────────────────────────────────────────────────────────────────
  originalImageUrl?: string;
  enhancedImageUrl?: string;
  gradCAMUrl?: string;
  hasGradCAM: boolean;

  // ── Review State ──────────────────────────────────────────────────────────────
  reviewStatus: ReviewCaseStatus;
  priority: ReviewPriority;

  // ── Human Clinical Decision (Layer 3 — set on review submission) ──────────────
  /** Set after submitClinicalReview() */
  clinicalDecision?: ClinicalDecision;
  /** Set when clinicalDecision === 'OVERRIDE_AI' */
  clinicianGrade?: ClinicianGrade;
  /** Reviewer name */
  reviewer?: string;
  /** Review notes */
  reviewNotes?: string;
  /** ISO 8601 timestamp of review completion */
  reviewedAt?: string;

  // ── Audit Trail ───────────────────────────────────────────────────────────────
  auditEvents: ReviewEvent[];
}

// ─── Review Queue Filters ─────────────────────────────────────────────────────

export interface ReviewQueueFilters {
  status?: ReviewCaseStatus | 'ALL';
  referralFilter?: 'ALL' | 'REFERABLE' | 'NON-REFERABLE' | 'UNGRADABLE';
  priority?: ReviewPriority | 'ALL';
  /** Free-text search: matches screeningId or patientId */
  query?: string;
}

// ─── Review Queue Summary ─────────────────────────────────────────────────────

export interface ReviewQueueSummary {
  pendingReview: number;
  highPriority: number;
  reviewedToday: number;
  referableCases: number;
}
