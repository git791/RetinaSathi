/**
 * NetraMitra — Screening Types
 *
 * IMPORTANT: Three distinct concepts are represented here and must NEVER be merged:
 *   1. AI Prediction  → what the model output
 *   2. Referral Recommendation → clinical pathway determined by the screening system
 *   3. Human Clinical Decision → what the reviewing clinician decided
 *
 * The UI must always communicate which layer any given piece of information belongs to.
 */

// ─── AI Prediction ────────────────────────────────────────────────────────────

/** DR severity levels per standard grading (ETDRS-aligned 0-4 scale) */
export type DRLevel = 0 | 1 | 2 | 3 | 4;

/** Human-readable DR class labels */
export type DRClass =
  | 'No DR'
  | 'Mild DR'
  | 'Moderate DR'
  | 'Severe DR'
  | 'Proliferative DR';

/** Mapping from level to class for display */
export const DR_CLASS_MAP: Record<DRLevel, DRClass> = {
  0: 'No DR',
  1: 'Mild DR',
  2: 'Moderate DR',
  3: 'Severe DR',
  4: 'Proliferative DR',
};

// ─── Referral Status ──────────────────────────────────────────────────────────

/** Referral recommendation from the automated screening pipeline */
export type ReferralStatus = 'NON-REFERABLE' | 'REFERABLE';

// ─── Image Quality ────────────────────────────────────────────────────────────

/** Image quality gate outcome */
export type QualityStatus = 'GOOD' | 'BORDERLINE' | 'UNGRADABLE';

// ─── Human Review ─────────────────────────────────────────────────────────────

/** Status of the human clinical review step */
export type ReviewStatus =
  | 'PENDING'
  | 'AGREED'
  | 'OVERRIDDEN'
  | 'SPECIALIST_REQUESTED';

/** A clinician's review decision with full audit trail */
export interface ClinicalReview {
  /** The reviewing clinician's ID or name */
  reviewer: string;
  /** What the clinician decided */
  reviewStatus: ReviewStatus;
  /** Free-text clinical notes — required when overriding */
  reviewNotes?: string;
  /** Clinical assessment if overriding AI result */
  clinicalAssessment?: string;
  /** Reason for override — required when reviewStatus is OVERRIDDEN */
  overrideReason?: string;
  /** ISO 8601 timestamp of review */
  timestamp: string;
}

// ─── Quality Detail ────────────────────────────────────────────────────────────

/** Per-dimension image quality metrics */
export interface QualityDetail {
  /** Focus/sharpness score 0-1 */
  focusScore?: number;
  focusStatus?: QualityStatus;
  /** Illumination/brightness score 0-1 */
  illuminationScore?: number;
  illuminationStatus?: QualityStatus;
  /** Field of view adequacy score 0-1 */
  fieldOfViewScore?: number;
  fieldOfViewStatus?: QualityStatus;
}

// ─── Core Screening Result ────────────────────────────────────────────────────

/**
 * The structured output of the MATLAB screening pipeline.
 *
 * This represents what the AI pipeline returns — NOT a clinical diagnosis.
 * Always labeled as "AI Screening Result" in the UI.
 *
 * Corresponds to the MATLAB output of:
 *   summary = runScreening(image, netTrained);
 */
export interface ScreeningResult {
  // ── Identification ──────────────────────────────────────────────────────────
  screeningId: string;
  patientId?: string;
  eye?: 'LEFT' | 'RIGHT';
  timestamp: string;

  // ── AI Prediction (Layer 1) ──────────────────────────────────────────────────
  /** DR severity level (0 = No DR, 4 = Proliferative DR) */
  predictedLevel: DRLevel;
  /** Human-readable DR class */
  predictedClass: DRClass;
  /**
   * Model confidence score (0-1).
   * Note: raw softmax confidence — not a calibrated clinical probability.
   * Display as informational, not as clinical certainty.
   */
  confidence: number;

  // ── Referral Recommendation (Layer 2) ────────────────────────────────────────
  /** Automated referral recommendation from screening pipeline */
  referralStatus: ReferralStatus;
  /** Human-readable recommendation text for display */
  recommendation: string;

  // ── Image Quality ─────────────────────────────────────────────────────────────
  /** Overall image quality gate outcome */
  qualityStatus: QualityStatus;
  /** Overall quality score (0-1) */
  qualityScore: number;
  /** Whether image enhancement was applied before classification */
  wasEnhanced?: boolean;
  /** Per-dimension quality breakdown */
  qualityDetail?: QualityDetail;

  // ── Explainability ────────────────────────────────────────────────────────────
  /**
   * Whether a Grad-CAM visualization is available.
   * Note: Grad-CAM is classification explainability (Model Attention),
   * NOT lesion segmentation. Do not label as "Disease Location".
   */
  hasGradCAM: boolean;
  /** URL or base64 data URI of the Grad-CAM heatmap overlay */
  gradCAMUrl?: string;

  // ── Processed Images ─────────────────────────────────────────────────────────
  /** URL or base64 of the original uploaded image */
  originalImageUrl?: string;
  /** URL or base64 of the enhanced image (if enhancement was applied) */
  enhancedImageUrl?: string;
  /** Saliency score map data (for advanced visualization) */
  scoreMap?: number[][];

  // ── Human Clinical Decision (Layer 3) ────────────────────────────────────────
  /** Clinical review — present only after a clinician has reviewed */
  clinicalReview?: ClinicalReview;
}

// ─── Screening Record (for lists/history) ────────────────────────────────────

/**
 * Lightweight record used in tables and history lists.
 * Does not include image data or large arrays.
 */
export interface ScreeningRecord {
  screeningId: string;
  patientId: string;
  patientName?: string;
  eye: 'LEFT' | 'RIGHT';
  timestamp: string;
  predictedLevel: DRLevel;
  predictedClass: DRClass;
  confidence: number;
  referralStatus: ReferralStatus;
  qualityStatus: QualityStatus;
  reviewStatus: ReviewStatus;
  reviewer?: string;
  /** Operator who performed the screening */
  operator?: string;
}

// ─── Demo Mode ────────────────────────────────────────────────────────────────

/**
 * Identifies whether data comes from a live inference or a demo.
 * Always surfaced in the UI so users know the data source.
 */
export type DataSource = 'LIVE' | 'DEMO' | 'MOCK';

// ─── Patient Form Data ────────────────────────────────────────────────────────

/** Form data collected from the operator before starting a screening */
export interface PatientFormData {
  /** Required — internal patient identifier */
  patientId: string;
  /** Optional display name */
  patientName: string;
  /** Age as string (form input); parse to number before storage */
  age: string;
  sex: 'M' | 'F' | 'Other' | '';
  /** Required — which eye is being screened */
  eye: 'LEFT' | 'RIGHT' | '';
  /** Optional free-text notes */
  notes: string;
}

export const EMPTY_PATIENT_FORM: PatientFormData = {
  patientId: '',
  patientName: '',
  age: '',
  sex: '',
  eye: '',
  notes: '',
};

// ─── Quality Assessment ────────────────────────────────────────────────────────

/**
 * Structured quality assessment result from the screening pipeline.
 * Richer than QualityDetail — includes the workflow action and messaging.
 */
export interface QualityAssessment {
  screeningId: string;
  /** Overall pass/fail outcome */
  overallStatus: QualityStatus;
  /** Composite quality score 0–1 */
  overallScore: number;
  /** Focus / sharpness */
  focusScore: number;
  focusStatus: QualityStatus;
  /** Illumination / brightness */
  illuminationScore: number;
  illuminationStatus: QualityStatus;
  /** Retinal field of view coverage */
  fieldOfViewScore: number;
  fieldOfViewStatus: QualityStatus;
  /** Whether image enhancement was / will be applied */
  wasEnhanced: boolean;
  /** Workflow action determined by the pipeline */
  action: 'PROCEED' | 'ENHANCE_AND_PROCEED' | 'RECAPTURE';
  /** Short message for display */
  message: string;
  /** Actionable guidance — populated for UNGRADABLE only */
  recaptureGuidance?: string[];
}

// ─── Workflow State Machine ────────────────────────────────────────────────────

/**
 * Discriminated union representing each step of the screening workflow.
 * Data flows forward — later states carry everything earlier states had.
 *
 * Transitions:
 *   IDLE → IMAGE_SELECTED → QUALITY_CHECK → QUALITY_RESULT
 *   QUALITY_RESULT (BORDERLINE) → ENHANCING → ANALYZING
 *   QUALITY_RESULT (GOOD)                  → ANALYZING
 *   QUALITY_RESULT (UNGRADABLE)            → STOP (no AI call)
 *   ANALYZING → (navigate to /screening/[id]/result)
 *   Any → ERROR
 */
export type WorkflowState =
  | { type: 'IDLE' }
  | {
      type: 'IMAGE_SELECTED';
      imageFile: File;
      imageUrl: string;
    }
  | {
      type: 'QUALITY_CHECK';
      imageFile: File;
      imageUrl: string;
      patientData: PatientFormData;
    }
  | {
      type: 'QUALITY_RESULT';
      imageFile: File;
      imageUrl: string;
      patientData: PatientFormData;
      quality: QualityAssessment;
    }
  | {
      type: 'ENHANCING';
      imageFile: File;
      imageUrl: string;
      patientData: PatientFormData;
      quality: QualityAssessment;
    }
  | {
      type: 'ANALYZING';
      imageFile: File;
      imageUrl: string;
      patientData: PatientFormData;
      quality: QualityAssessment;
    }
  | {
      type: 'ERROR';
      message: string;
      userMessage: string;
      /** Action to offer the user for recovery */
      recovery: 'RESET' | 'RETRY';
    };
