/**
 * NetraMitra — Demo / Mock Data
 *
 * All data is clearly synthetic. Does NOT represent real patients.
 * Used when application runs in Demo Mode (MATLAB backend unavailable).
 */

import type { ScreeningRecord, ScreeningResult, QualityAssessment } from '@/types/screening';
import { DR_CLASS_MAP } from '@/types/screening';

// ─── Demo Screening Records (dashboard table) ─────────────────────────────────

export const DEMO_SCREENING_RECORDS: ScreeningRecord[] = [
  {
    screeningId: 'SCR-2026-0041',
    patientId: 'PT-10047',
    patientName: 'Ananya R.',
    eye: 'RIGHT',
    timestamp: new Date(Date.now() - 1000 * 60 * 18).toISOString(),
    predictedLevel: 0,
    predictedClass: DR_CLASS_MAP[0],
    confidence: 0.9782,
    referralStatus: 'NON-REFERABLE',
    qualityStatus: 'BORDERLINE',
    reviewStatus: 'AGREED',
    reviewer: 'Dr. Sharma',
    operator: 'Tech. Meena',
  },
  {
    screeningId: 'SCR-2026-0040',
    patientId: 'PT-10039',
    patientName: 'Rajan P.',
    eye: 'LEFT',
    timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    predictedLevel: 2,
    predictedClass: DR_CLASS_MAP[2],
    confidence: 0.8134,
    referralStatus: 'REFERABLE',
    qualityStatus: 'GOOD',
    reviewStatus: 'PENDING',
    operator: 'Tech. Suresh',
  },
  {
    screeningId: 'SCR-2026-0039',
    patientId: 'PT-10051',
    patientName: 'Priya M.',
    eye: 'RIGHT',
    timestamp: new Date(Date.now() - 1000 * 60 * 92).toISOString(),
    predictedLevel: 1,
    predictedClass: DR_CLASS_MAP[1],
    confidence: 0.7419,
    referralStatus: 'NON-REFERABLE',
    qualityStatus: 'GOOD',
    reviewStatus: 'PENDING',
    operator: 'Tech. Meena',
  },
  {
    screeningId: 'SCR-2026-0038',
    patientId: 'PT-10022',
    patientName: 'Vikram S.',
    eye: 'LEFT',
    timestamp: new Date(Date.now() - 1000 * 60 * 150).toISOString(),
    predictedLevel: 3,
    predictedClass: DR_CLASS_MAP[3],
    confidence: 0.8891,
    referralStatus: 'REFERABLE',
    qualityStatus: 'GOOD',
    reviewStatus: 'AGREED',
    reviewer: 'Dr. Patel',
    operator: 'Tech. Suresh',
  },
  {
    screeningId: 'SCR-2026-0037',
    patientId: 'PT-10058',
    patientName: 'Kavitha L.',
    eye: 'RIGHT',
    timestamp: new Date(Date.now() - 1000 * 60 * 210).toISOString(),
    predictedLevel: 0,
    predictedClass: DR_CLASS_MAP[0],
    confidence: 0.9341,
    referralStatus: 'NON-REFERABLE',
    qualityStatus: 'UNGRADABLE',
    reviewStatus: 'PENDING',
    operator: 'Tech. Meena',
  },
];

// ─── Demo KPI Values ──────────────────────────────────────────────────────────

export const DEMO_KPI = {
  screeningsToday: 14,
  referableCases: 3,
  pendingReviews: 7,
  ungradableImages: 2,
};

// ─── Quality Assessment Scenarios ────────────────────────────────────────────

/** BORDERLINE quality — enhancement applied, then screening proceeds */
export const QUALITY_BORDERLINE: Omit<QualityAssessment, 'screeningId'> = {
  overallStatus: 'BORDERLINE',
  overallScore: 0.6149,
  focusScore: 0.72,
  focusStatus: 'GOOD',
  illuminationScore: 0.58,
  illuminationStatus: 'BORDERLINE',
  fieldOfViewScore: 0.65,
  fieldOfViewStatus: 'BORDERLINE',
  wasEnhanced: true,
  action: 'ENHANCE_AND_PROCEED',
  message: 'Image quality is borderline. Enhancement has been applied before screening.',
};

/** GOOD quality — proceed directly */
export const QUALITY_GOOD: Omit<QualityAssessment, 'screeningId'> = {
  overallStatus: 'GOOD',
  overallScore: 0.8741,
  focusScore: 0.91,
  focusStatus: 'GOOD',
  illuminationScore: 0.85,
  illuminationStatus: 'GOOD',
  fieldOfViewScore: 0.88,
  fieldOfViewStatus: 'GOOD',
  wasEnhanced: false,
  action: 'PROCEED',
  message: 'Image quality is acceptable for AI-assisted screening.',
};

/** UNGRADABLE quality — pipeline stops, recapture required */
export const QUALITY_UNGRADABLE: Omit<QualityAssessment, 'screeningId'> = {
  overallStatus: 'UNGRADABLE',
  overallScore: 0.2314,
  focusScore: 0.24,
  focusStatus: 'UNGRADABLE',
  illuminationScore: 0.31,
  illuminationStatus: 'UNGRADABLE',
  fieldOfViewScore: 0.19,
  fieldOfViewStatus: 'UNGRADABLE',
  wasEnhanced: false,
  action: 'RECAPTURE',
  message: 'The image could not be reliably assessed. Please capture another retinal image.',
  recaptureGuidance: [
    'Move the camera closer to the eye',
    'Ensure the retina is centered in the frame',
    'Avoid excessive glare or reflection',
    'Ensure sufficient room illumination',
    'Ask the patient to keep the eye still',
    'Capture the full retinal field of view',
  ],
};

// ─── Screening Result Scenarios ───────────────────────────────────────────────

/**
 * Scenario A — Level 0, 97.8%, Non-Referable, Borderline quality → enhanced
 * Demo: no DR signs detected in a well-controlled diabetic patient.
 */
export const SCENARIO_A: Omit<ScreeningResult, 'screeningId' | 'timestamp' | 'originalImageUrl'> = {
  patientId: 'PT-DEMO-A',
  eye: 'RIGHT',
  predictedLevel: 0,
  predictedClass: DR_CLASS_MAP[0],
  confidence: 0.9782,
  referralStatus: 'NON-REFERABLE',
  recommendation:
    'No DR signs detected. No immediate referral indicated based on automated screening. Routine annual review recommended.',
  qualityStatus: 'BORDERLINE',
  qualityScore: 0.6149,
  wasEnhanced: true,
  qualityDetail: {
    focusScore: 0.72,
    focusStatus: 'GOOD',
    illuminationScore: 0.58,
    illuminationStatus: 'BORDERLINE',
    fieldOfViewScore: 0.65,
    fieldOfViewStatus: 'BORDERLINE',
  },
  hasGradCAM: true,
};

/**
 * Scenario B — Level 2, 81.3%, Referable, Good quality
 * Demo: moderate DR detected in good-quality image.
 */
export const SCENARIO_B: Omit<ScreeningResult, 'screeningId' | 'timestamp' | 'originalImageUrl'> = {
  patientId: 'PT-DEMO-B',
  eye: 'LEFT',
  predictedLevel: 2,
  predictedClass: DR_CLASS_MAP[2],
  confidence: 0.8134,
  referralStatus: 'REFERABLE',
  recommendation:
    'Moderate DR detected. Clinical review by an ophthalmologist is recommended. Referral to secondary care is indicated.',
  qualityStatus: 'GOOD',
  qualityScore: 0.8741,
  wasEnhanced: false,
  qualityDetail: {
    focusScore: 0.91,
    focusStatus: 'GOOD',
    illuminationScore: 0.85,
    illuminationStatus: 'GOOD',
    fieldOfViewScore: 0.88,
    fieldOfViewStatus: 'GOOD',
  },
  hasGradCAM: true,
};

/**
 * Scenario C — Level 3, 88.9%, Referable, Good quality
 * Demo: severe DR detected — urgent referral pathway.
 */
export const SCENARIO_C: Omit<ScreeningResult, 'screeningId' | 'timestamp' | 'originalImageUrl'> = {
  patientId: 'PT-DEMO-C',
  eye: 'RIGHT',
  predictedLevel: 3,
  predictedClass: DR_CLASS_MAP[3],
  confidence: 0.8891,
  referralStatus: 'REFERABLE',
  recommendation:
    'Severe DR detected. Urgent referral to an ophthalmologist is strongly recommended. Do not delay clinical review.',
  qualityStatus: 'GOOD',
  qualityScore: 0.9012,
  wasEnhanced: false,
  qualityDetail: {
    focusScore: 0.93,
    focusStatus: 'GOOD',
    illuminationScore: 0.89,
    illuminationStatus: 'GOOD',
    fieldOfViewScore: 0.91,
    fieldOfViewStatus: 'GOOD',
  },
  hasGradCAM: true,
};

/** Legacy alias used by existing dashboard + service code */
export const DEMO_SCREENING_RESULT: ScreeningResult = {
  ...SCENARIO_B,
  screeningId: 'SCR-2026-DEMO-001',
  timestamp: new Date().toISOString(),
};

export const DEMO_SCREENING_RESULT_NORMAL: ScreeningResult = {
  ...SCENARIO_A,
  screeningId: 'SCR-2026-DEMO-002',
  timestamp: new Date().toISOString(),
};

// ─── Review Queue Demo Cases ──────────────────────────────────────────────────

import type { ReviewCase } from '@/types/review';

const now = Date.now();
const mins = (m: number) => new Date(now - m * 60000).toISOString();

/** 5 demo review cases covering the full clinical spectrum */
export const DEMO_REVIEW_CASES: ReviewCase[] = [
  {
    // Case A — Level 2, Referable, Pending, High Priority
    screeningId: 'SCR-2026-0040',
    patientId: 'PT-10039',
    patientName: 'Rajan P.',
    eye: 'LEFT',
    screeningTimestamp: mins(45),
    predictedLevel: 2,
    predictedClass: DR_CLASS_MAP[2],
    confidence: 0.8134,
    referralStatus: 'REFERABLE',
    qualityStatus: 'GOOD',
    qualityScore: 0.8741,
    wasEnhanced: false,
    qualityDetail: { focusScore: 0.91, focusStatus: 'GOOD', illuminationScore: 0.85, illuminationStatus: 'GOOD', fieldOfViewScore: 0.88, fieldOfViewStatus: 'GOOD' },
    hasGradCAM: true,
    reviewStatus: 'PENDING',
    priority: 'HIGH',
    auditEvents: [
      { id: 'evt-1', event: 'Screening submitted', actorType: 'OPERATOR', actor: 'Tech. Suresh', timestamp: mins(47) },
      { id: 'evt-2', event: 'AI screening completed', actorType: 'SYSTEM', timestamp: mins(45) },
    ],
  },
  {
    // Case B — Level 3, Referable, Pending, High Priority
    screeningId: 'SCR-2026-0038',
    patientId: 'PT-10022',
    patientName: 'Vikram S.',
    eye: 'LEFT',
    screeningTimestamp: mins(150),
    predictedLevel: 3,
    predictedClass: DR_CLASS_MAP[3],
    confidence: 0.8891,
    referralStatus: 'REFERABLE',
    qualityStatus: 'GOOD',
    qualityScore: 0.9012,
    wasEnhanced: false,
    qualityDetail: { focusScore: 0.93, focusStatus: 'GOOD', illuminationScore: 0.89, illuminationStatus: 'GOOD', fieldOfViewScore: 0.91, fieldOfViewStatus: 'GOOD' },
    hasGradCAM: true,
    reviewStatus: 'PENDING',
    priority: 'HIGH',
    auditEvents: [
      { id: 'evt-3', event: 'Screening submitted', actorType: 'OPERATOR', actor: 'Tech. Suresh', timestamp: mins(152) },
      { id: 'evt-4', event: 'AI screening completed', actorType: 'SYSTEM', timestamp: mins(150) },
    ],
  },
  {
    // Case C — Level 0, Non-Referable, Completed
    screeningId: 'SCR-2026-0041',
    patientId: 'PT-10047',
    patientName: 'Ananya R.',
    eye: 'RIGHT',
    screeningTimestamp: mins(18),
    predictedLevel: 0,
    predictedClass: DR_CLASS_MAP[0],
    confidence: 0.9782,
    referralStatus: 'NON-REFERABLE',
    qualityStatus: 'BORDERLINE',
    qualityScore: 0.6149,
    wasEnhanced: true,
    qualityDetail: { focusScore: 0.72, focusStatus: 'GOOD', illuminationScore: 0.58, illuminationStatus: 'BORDERLINE', fieldOfViewScore: 0.65, fieldOfViewStatus: 'BORDERLINE' },
    hasGradCAM: true,
    reviewStatus: 'COMPLETED',
    priority: 'NORMAL',
    clinicalDecision: 'AGREE_WITH_AI',
    clinicianGrade: 0,
    reviewer: 'Dr. Sharma',
    reviewNotes: 'Image quality borderline but enhancement acceptable. No DR features visible. Agrees with AI result.',
    reviewedAt: mins(5),
    auditEvents: [
      { id: 'evt-5', event: 'Screening submitted', actorType: 'OPERATOR', actor: 'Tech. Meena', timestamp: mins(20) },
      { id: 'evt-6', event: 'AI screening completed', actorType: 'SYSTEM', timestamp: mins(18) },
      { id: 'evt-7', event: 'Review started', actorType: 'CLINICIAN', actor: 'Dr. Sharma', timestamp: mins(10) },
      { id: 'evt-8', event: 'Clinical review completed — Agreed with AI', actorType: 'CLINICIAN', actor: 'Dr. Sharma', timestamp: mins(5) },
    ],
  },
  {
    // Case D — Level 1, Non-Referable, Pending, Normal
    screeningId: 'SCR-2026-0039',
    patientId: 'PT-10051',
    patientName: 'Priya M.',
    eye: 'RIGHT',
    screeningTimestamp: mins(92),
    predictedLevel: 1,
    predictedClass: DR_CLASS_MAP[1],
    confidence: 0.7419,
    referralStatus: 'NON-REFERABLE',
    qualityStatus: 'GOOD',
    qualityScore: 0.8200,
    wasEnhanced: false,
    qualityDetail: { focusScore: 0.84, focusStatus: 'GOOD', illuminationScore: 0.80, illuminationStatus: 'GOOD', fieldOfViewScore: 0.82, fieldOfViewStatus: 'GOOD' },
    hasGradCAM: true,
    reviewStatus: 'PENDING',
    priority: 'NORMAL',
    auditEvents: [
      { id: 'evt-9', event: 'Screening submitted', actorType: 'OPERATOR', actor: 'Tech. Meena', timestamp: mins(94) },
      { id: 'evt-10', event: 'AI screening completed', actorType: 'SYSTEM', timestamp: mins(92) },
    ],
  },
  {
    // Case E — Ungradable, no AI prediction
    screeningId: 'SCR-2026-0037',
    patientId: 'PT-10058',
    patientName: 'Kavitha L.',
    eye: 'RIGHT',
    screeningTimestamp: mins(210),
    predictedLevel: null,
    predictedClass: null,
    confidence: null,
    referralStatus: null,
    qualityStatus: 'UNGRADABLE',
    qualityScore: 0.2314,
    wasEnhanced: false,
    qualityDetail: { focusScore: 0.24, focusStatus: 'UNGRADABLE', illuminationScore: 0.31, illuminationStatus: 'UNGRADABLE', fieldOfViewScore: 0.19, fieldOfViewStatus: 'UNGRADABLE' },
    hasGradCAM: false,
    reviewStatus: 'PENDING',
    priority: 'NORMAL',
    auditEvents: [
      { id: 'evt-11', event: 'Screening submitted', actorType: 'OPERATOR', actor: 'Tech. Meena', timestamp: mins(212) },
      { id: 'evt-12', event: 'Image quality check failed — Ungradable', actorType: 'SYSTEM', timestamp: mins(210) },
    ],
  },
];

export const DEMO_REVIEW_SUMMARY = {
  pendingReview: 3,
  highPriority: 2,
  reviewedToday: 1,
};

// ─── Patient History Demo Data ────────────────────────────────────────────────

import type { Patient, PatientSummary } from '@/types/patient';

export const DEMO_PATIENTS: Patient[] = [
  {
    patientId: 'PT-10039',
    name: 'Rajan P.',
    age: 58,
    sex: 'M',
    isDiabetic: true,
    diabetesDurationYears: 12,
    firstSeenDate: mins(60 * 24 * 365), // 1 year ago
    lastSeenDate: mins(45),
    screeningCount: 2,
    facility: 'City Clinic',
    district: 'North District',
  },
  {
    patientId: 'PT-10022',
    name: 'Vikram S.',
    age: 64,
    sex: 'M',
    isDiabetic: true,
    diabetesDurationYears: 15,
    firstSeenDate: mins(150),
    lastSeenDate: mins(150),
    screeningCount: 1,
    facility: 'Main Hospital',
    district: 'South District',
  },
  {
    patientId: 'PT-10047',
    name: 'Ananya R.',
    age: 49,
    sex: 'F',
    isDiabetic: true,
    diabetesDurationYears: 4,
    firstSeenDate: mins(18),
    lastSeenDate: mins(18),
    screeningCount: 1,
    facility: 'City Clinic',
    district: 'North District',
  },
  {
    patientId: 'PT-10058',
    name: 'Kavitha L.',
    age: 52,
    sex: 'F',
    isDiabetic: true,
    diabetesDurationYears: 8,
    firstSeenDate: mins(60 * 24 * 90), // 3 months ago
    lastSeenDate: mins(210),
    screeningCount: 2,
    facility: 'East Clinic',
    district: 'East District',
  },
];

export const DEMO_PATIENT_SUMMARIES: PatientSummary[] = DEMO_PATIENTS.map((p) => {
  // Find the latest case for this patient
  const latestCase = DEMO_REVIEW_CASES.find((c) => c.patientId === p.patientId);
  return {
    patientId: p.patientId,
    name: p.name,
    age: p.age,
    lastSeenDate: p.lastSeenDate,
    screeningCount: p.screeningCount ?? 0,
    lastReferralStatus: latestCase?.referralStatus ?? undefined,
    lastPredictedLevel: latestCase?.predictedLevel,
    lastEye: latestCase?.eye,
    facility: p.facility,
  };
});

// We add a few historical cases directly to DEMO_REVIEW_CASES to simulate longitudinal data.
// Patient PT-10039 (Rajan P.) had a screening 1 year ago (Level 0) and the current one (Level 2).
// Patient PT-10058 (Kavitha L.) had a screening 3 months ago (Level 1) and the current one (Ungradable).

DEMO_REVIEW_CASES.push(
  {
    screeningId: 'SCR-2025-0901',
    patientId: 'PT-10039',
    patientName: 'Rajan P.',
    eye: 'LEFT',
    screeningTimestamp: mins(60 * 24 * 365), // 1 year ago
    predictedLevel: 0,
    predictedClass: DR_CLASS_MAP[0],
    confidence: 0.9412,
    referralStatus: 'NON-REFERABLE',
    qualityStatus: 'GOOD',
    qualityScore: 0.88,
    wasEnhanced: false,
    qualityDetail: { focusScore: 0.9, focusStatus: 'GOOD', illuminationScore: 0.85, illuminationStatus: 'GOOD', fieldOfViewScore: 0.89, fieldOfViewStatus: 'GOOD' },
    hasGradCAM: true,
    reviewStatus: 'COMPLETED',
    priority: 'NORMAL',
    clinicalDecision: 'AGREE_WITH_AI',
    clinicianGrade: 0,
    reviewer: 'Dr. Sharma',
    reviewNotes: 'No visible retinopathy. Annual review recommended.',
    reviewedAt: mins(60 * 24 * 364),
    auditEvents: [],
  },
  {
    screeningId: 'SCR-2026-0005',
    patientId: 'PT-10058',
    patientName: 'Kavitha L.',
    eye: 'RIGHT',
    screeningTimestamp: mins(60 * 24 * 90), // 3 months ago
    predictedLevel: 1,
    predictedClass: DR_CLASS_MAP[1],
    confidence: 0.7891,
    referralStatus: 'NON-REFERABLE',
    qualityStatus: 'GOOD',
    qualityScore: 0.82,
    wasEnhanced: false,
    qualityDetail: { focusScore: 0.85, focusStatus: 'GOOD', illuminationScore: 0.8, illuminationStatus: 'GOOD', fieldOfViewScore: 0.81, fieldOfViewStatus: 'GOOD' },
    hasGradCAM: true,
    reviewStatus: 'COMPLETED',
    priority: 'NORMAL',
    clinicalDecision: 'AGREE_WITH_AI',
    clinicianGrade: 1,
    reviewer: 'Dr. Gupta',
    reviewNotes: 'Mild NPDR. Re-screen in 6 months.',
    reviewedAt: mins(60 * 24 * 89),
    auditEvents: [],
  }
);

