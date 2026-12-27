/**
 * NetraMitra — Screening Service
 *
 * Abstract service interface + mock implementation.
 *
 * ARCHITECTURE NOTE:
 * Pages import only `screeningService` (the singleton). They never import
 * the concrete class. Swapping MockScreeningService for RealScreeningService
 * requires changing only the final line — no page code changes needed.
 *
 * MATLAB pipeline entry point (future):
 *   summary = runScreening(image, netTrained);
 */

import type {
  ScreeningResult,
  ScreeningRecord,
  QualityAssessment,
  PatientFormData,
  ReviewStatus,
} from '@/types/screening';
import type {
  ReviewCase,
  ReviewQueueFilters,
  ReviewQueueSummary,
  ClinicalReviewSubmission,
} from '@/types/review';
import type { ApiResponse, PaginatedResponse, PaginationParams } from '@/types/common';
import {
  DEMO_SCREENING_RECORDS,
  DEMO_KPI,
  SCENARIO_A,
  SCENARIO_B,
  SCENARIO_C,
  QUALITY_GOOD,
  QUALITY_BORDERLINE,
  QUALITY_UNGRADABLE,
  DEMO_REVIEW_CASES,
} from '@/mock/demoData';

// ─── Service Interface ────────────────────────────────────────────────────────

export interface IScreeningService {
  /**
   * Step 1 of 2: Assess image quality only.
   * Pipeline: Quality Assessment → (Enhancement if needed)
   *
   * Returns QualityAssessment with action:
   *   PROCEED            → image is GOOD, call startScreening next
   *   ENHANCE_AND_PROCEED → image is BORDERLINE, call startScreening next
   *   RECAPTURE          → image is UNGRADABLE, DO NOT call startScreening
   */
  assessQuality(
    imageFile: File,
    patientData: PatientFormData
  ): Promise<ApiResponse<QualityAssessment>>;

  /**
   * Step 2 of 2: Run full AI screening pipeline.
   * Only call this after assessQuality returns PROCEED or ENHANCE_AND_PROCEED.
   * Pipeline: DR Classification → Referral Decision → Grad-CAM
   *
   * Stores result by screeningId so getScreeningResult() can retrieve it.
   */
  startScreening(
    imageFile: File,
    patientData: PatientFormData,
    quality: QualityAssessment
  ): Promise<ApiResponse<ScreeningResult>>;

  /** Retrieve a full screening result by ID (from session store or API). */
  getScreeningResult(screeningId: string): Promise<ApiResponse<ScreeningResult>>;

  /** Paginated screening history. */
  getScreeningHistory(
    params?: PaginationParams & { patientId?: string }
  ): Promise<ApiResponse<PaginatedResponse<ScreeningRecord>>>;

  /** Submit a human clinical review decision with full audit trail. */
  submitReview(
    screeningId: string,
    review: {
      reviewStatus: ReviewStatus;
      reviewer: string;
      reviewNotes?: string;
      overrideReason?: string;
      clinicalAssessment?: string;
    }
  ): Promise<ApiResponse<ScreeningResult>>;

  /** Dashboard KPI summary. */
  getDashboardKPIs(): Promise<
    ApiResponse<{
      screeningsToday: number;
      referableCases: number;
      pendingReviews: number;
      ungradableImages: number;
    }>
  >;

  // Legacy — kept for backward compatibility
  /** @deprecated Use assessQuality + startScreening instead */
  runScreening(imageFile: File): Promise<ApiResponse<ScreeningResult>>;

  // ── Review Queue ────────────────────────────────────────────────────────────

  /** Fetch the review queue with optional filters. */
  getReviewQueue(
    filters?: ReviewQueueFilters
  ): Promise<ApiResponse<ReviewCase[]>>;

  /** Fetch a single review case by screening ID. */
  getReviewCase(screeningId: string): Promise<ApiResponse<ReviewCase>>;

  /** Mark a case as IN_REVIEW and add audit event. */
  startReview(screeningId: string, reviewer: string): Promise<ApiResponse<ReviewCase>>;

  /** Submit the completed clinical review decision. */
  submitClinicalReview(
    screeningId: string,
    review: ClinicalReviewSubmission
  ): Promise<ApiResponse<ReviewCase>>;

  /** Review queue KPI summary. */
  getReviewQueueSummary(): Promise<ApiResponse<ReviewQueueSummary>>;

  // ── Patient History ─────────────────────────────────────────────────────────

  /** Fetch matching patients based on query (ID or Name). */
  getPatients(query?: string): Promise<ApiResponse<import('@/types/patient').PatientSummary[]>>;

  /** Fetch a specific patient's details. */
  getPatient(patientId: string): Promise<ApiResponse<import('@/types/patient').Patient>>;

  /** Fetch the full screening timeline for a patient. */
  getPatientScreeningHistory(
    patientId: string,
    filters?: import('@/types/patient').PatientHistoryFilters
  ): Promise<ApiResponse<ReviewCase[]>>;

  // ── Reports ─────────────────────────────────────────────────────────────────

  /** Fetch reports based on filters */
  getReports(filters?: import('@/types/report').ReportFilters): Promise<ApiResponse<ReviewCase[]>>;

  /** Fetch a specific report by ID (which is the screening ID) */
  getReport(screeningId: string): Promise<ApiResponse<ReviewCase>>;

  // ── Analytics ───────────────────────────────────────────────────────────────

  /** Fetch dashboard analytics based on a time range */
  getAnalytics(timeRange: 'today' | '7days' | '30days' | 'all'): Promise<ApiResponse<import('@/types/analytics').AnalyticsSummary>>;

  /** Fetch static validation metrics for the current model prototype */
  getValidationMetrics(): Promise<ApiResponse<import('@/types/analytics').ValidationMetrics>>;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const delay = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

const ok = <T>(data: T): ApiResponse<T> => ({
  success: true,
  data,
  timestamp: new Date().toISOString(),
});

const fail = (
  code: string,
  message: string,
  userMessage: string
): ApiResponse<never> => ({
  success: false,
  error: { code, message, userMessage },
  timestamp: new Date().toISOString(),
});

/** Generate a unique screening ID */
const newScreeningId = () =>
  `SCR-${new Date().getFullYear()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

/**
 * Determine which demo scenario to use based on filename.
 * Scenario selection:
 *   filename contains 'ungradable' → UNGRADABLE quality (D)
 *   filename contains 'severe'     → Scenario C (Level 3)
 *   filename contains 'normal'     → Scenario A (Level 0)
 *   default                        → Scenario B (Level 2, BORDERLINE quality) — most demo-worthy
 */
function pickScenario(filename: string): 'A' | 'B' | 'C' | 'UNGRADABLE' {
  const name = filename.toLowerCase();
  if (name.includes('ungradable')) return 'UNGRADABLE';
  if (name.includes('severe') || name.includes('level3') || name.includes('proliferative')) return 'C';
  if (name.includes('normal') || name.includes('level0') || name.includes('nodr')) return 'A';
  return 'B'; // default — moderate DR, borderline quality
}

// ─── Mock Implementation ──────────────────────────────────────────────────────

class MockScreeningService implements IScreeningService {
  /**
   * In-memory session store.
   * Populated by startScreening(), read by getScreeningResult().
   * In the real implementation this will be a database / API call.
   */
  private readonly sessionStore = new Map<string, ScreeningResult>();

  async assessQuality(
    imageFile: File,
    patientData: PatientFormData
  ): Promise<ApiResponse<QualityAssessment>> {
    void patientData;
    if (!imageFile) {
      return fail('NO_IMAGE', 'No image provided', 'Please upload a retinal image to begin screening.');
    }

    // Simulate quality pipeline (1.2 s)
    await delay(1200);

    const scenario = pickScenario(imageFile.name);
    const screeningId = newScreeningId();

    if (scenario === 'UNGRADABLE') {
      return ok({ ...QUALITY_UNGRADABLE, screeningId });
    }
    if (scenario === 'A' || scenario === 'C') {
      return ok({ ...QUALITY_GOOD, screeningId });
    }
    // Default: Scenario B → BORDERLINE
    return ok({ ...QUALITY_BORDERLINE, screeningId });
  }

  async startScreening(
    imageFile: File,
    patientData: PatientFormData,
    quality: QualityAssessment
  ): Promise<ApiResponse<ScreeningResult>> {
    // Simulate AI pipeline (classification + grad-cam) — 2 s
    await delay(2000);

    const scenario = pickScenario(imageFile.name);
    const base = scenario === 'C' ? SCENARIO_C : scenario === 'A' ? SCENARIO_A : SCENARIO_B;

    const result: ScreeningResult = {
      ...base,
      screeningId: quality.screeningId,
      patientId: patientData.patientId || 'PT-DEMO',
      eye: patientData.eye as 'LEFT' | 'RIGHT',
      timestamp: new Date().toISOString(),
      originalImageUrl: URL.createObjectURL(imageFile),
      wasEnhanced: quality.wasEnhanced,
      qualityStatus: quality.overallStatus,
      qualityScore: quality.overallScore,
      qualityDetail: {
        focusScore: quality.focusScore,
        focusStatus: quality.focusStatus,
        illuminationScore: quality.illuminationScore,
        illuminationStatus: quality.illuminationStatus,
        fieldOfViewScore: quality.fieldOfViewScore,
        fieldOfViewStatus: quality.fieldOfViewStatus,
      },
    };

    // Persist for result page retrieval
    this.sessionStore.set(quality.screeningId, result);
    return ok(result);
  }

  async getScreeningResult(
    screeningId: string
  ): Promise<ApiResponse<ScreeningResult>> {
    await delay(200);

    const stored = this.sessionStore.get(screeningId);
    if (stored) return ok(stored);

    // Fallback for direct URL access (e.g. page reload in dev)
    return ok({
      ...SCENARIO_B,
      screeningId,
      timestamp: new Date().toISOString(),
    });
  }

  async getScreeningHistory(
    params?: PaginationParams & { patientId?: string }
  ): Promise<ApiResponse<PaginatedResponse<ScreeningRecord>>> {
    await delay(300);

    const page = params?.page ?? 1;
    const pageSize = params?.pageSize ?? 10;
    const filtered = params?.patientId
      ? DEMO_SCREENING_RECORDS.filter((r) => r.patientId === params.patientId)
      : DEMO_SCREENING_RECORDS;

    const start = (page - 1) * pageSize;
    return ok({
      items: filtered.slice(start, start + pageSize),
      total: filtered.length,
      page,
      pageSize,
      totalPages: Math.ceil(filtered.length / pageSize),
    });
  }

  async submitReview(
    screeningId: string,
    review: {
      reviewStatus: ReviewStatus;
      reviewer: string;
      reviewNotes?: string;
      overrideReason?: string;
      clinicalAssessment?: string;
    }
  ): Promise<ApiResponse<ScreeningResult>> {
    await delay(600);

    const stored = this.sessionStore.get(screeningId);
    const base = stored ?? { ...SCENARIO_B, screeningId, timestamp: new Date().toISOString() };
    const result: ScreeningResult = {
      ...base,
      clinicalReview: { ...review, timestamp: new Date().toISOString() },
    };
    this.sessionStore.set(screeningId, result);
    return ok(result);
  }

  async getDashboardKPIs(): Promise<
    ApiResponse<{
      screeningsToday: number;
      referableCases: number;
      pendingReviews: number;
      ungradableImages: number;
    }>
  > {
    await delay(200);
    return ok(DEMO_KPI);
  }

  /** @deprecated */
  async runScreening(imageFile: File): Promise<ApiResponse<ScreeningResult>> {
    const quality = await this.assessQuality(imageFile, {
      patientId: 'PT-DEMO',
      patientName: '',
      age: '',
      sex: '',
      eye: 'RIGHT',
      notes: '',
    });
    if (!quality.success || !quality.data) return fail('QUALITY_FAIL', 'Quality failed', 'Quality assessment failed.');
    return this.startScreening(imageFile, { patientId: 'PT-DEMO', patientName: '', age: '', sex: '', eye: 'RIGHT', notes: '' }, quality.data);
  }

  // ── Review Queue ────────────────────────────────────────────────────────────

  /**
   * In-memory review case store.
   * Pre-populated with 5 demo cases.
   * Updated in place on startReview() and submitClinicalReview().
   */
  private readonly reviewStore = new Map<string, ReviewCase>(
    DEMO_REVIEW_CASES.map((c) => [c.screeningId, { ...c }])
  );

  async getReviewQueue(
    filters?: ReviewQueueFilters
  ): Promise<ApiResponse<ReviewCase[]>> {
    await delay(300);

    let cases = Array.from(this.reviewStore.values());

    if (filters?.status && filters.status !== 'ALL') {
      cases = cases.filter((c) => c.reviewStatus === filters.status);
    }
    if (filters?.referralFilter && filters.referralFilter !== 'ALL') {
      if (filters.referralFilter === 'UNGRADABLE') {
        cases = cases.filter((c) => c.qualityStatus === 'UNGRADABLE');
      } else {
        cases = cases.filter((c) => c.referralStatus === filters.referralFilter);
      }
    }
    if (filters?.priority && filters.priority !== 'ALL') {
      cases = cases.filter((c) => c.priority === filters.priority);
    }
    if (filters?.query) {
      const q = filters.query.toLowerCase();
      cases = cases.filter(
        (c) =>
          c.screeningId.toLowerCase().includes(q) ||
          c.patientId.toLowerCase().includes(q) ||
          (c.patientName?.toLowerCase().includes(q) ?? false)
      );
    }

    // Sort: PENDING first, then by timestamp desc
    cases.sort((a, b) => {
      if (a.reviewStatus === 'PENDING' && b.reviewStatus !== 'PENDING') return -1;
      if (b.reviewStatus === 'PENDING' && a.reviewStatus !== 'PENDING') return 1;
      if (a.priority === 'HIGH' && b.priority !== 'HIGH') return -1;
      if (b.priority === 'HIGH' && a.priority !== 'HIGH') return 1;
      return new Date(b.screeningTimestamp).getTime() - new Date(a.screeningTimestamp).getTime();
    });

    return ok(cases);
  }

  async getReviewCase(screeningId: string): Promise<ApiResponse<ReviewCase>> {
    await delay(250);

    const stored = this.reviewStore.get(screeningId);
    if (stored) return ok({ ...stored });

    // Fallback: synthesise from screening session store if available
    const screening = this.sessionStore.get(screeningId);
    if (screening) {
      const reviewCase: ReviewCase = {
        screeningId: screening.screeningId,
        patientId: screening.patientId ?? 'PT-DEMO',
        eye: screening.eye ?? 'RIGHT',
        screeningTimestamp: screening.timestamp,
        predictedLevel: screening.predictedLevel,
        predictedClass: screening.predictedClass,
        confidence: screening.confidence,
        referralStatus: screening.referralStatus,
        qualityStatus: screening.qualityStatus,
        qualityScore: screening.qualityScore,
        wasEnhanced: screening.wasEnhanced ?? false,
        qualityDetail: screening.qualityDetail,
        originalImageUrl: screening.originalImageUrl,
        enhancedImageUrl: screening.enhancedImageUrl,
        gradCAMUrl: screening.gradCAMUrl,
        hasGradCAM: screening.hasGradCAM,
        reviewStatus: 'PENDING',
        priority: screening.predictedLevel !== null && screening.predictedLevel >= 2 ? 'HIGH' : 'NORMAL',
        auditEvents: [
          { id: 'auto-1', event: 'AI screening completed', actorType: 'SYSTEM', timestamp: screening.timestamp },
        ],
      };
      this.reviewStore.set(screeningId, reviewCase);
      return ok({ ...reviewCase });
    }

    return fail('NOT_FOUND', `Review case ${screeningId} not found`, 'This screening case could not be found.');
  }

  async startReview(screeningId: string, reviewer: string): Promise<ApiResponse<ReviewCase>> {
    await delay(150);

    const caseRes = await this.getReviewCase(screeningId);
    if (!caseRes.success || !caseRes.data) return fail('NOT_FOUND', 'Case not found', 'Review case not found.');

    const updated: ReviewCase = {
      ...caseRes.data,
      reviewStatus: 'IN_REVIEW',
      auditEvents: [
        ...caseRes.data.auditEvents,
        {
          id: `evt-start-${Date.now()}`,
          event: 'Review started',
          actorType: 'CLINICIAN',
          actor: reviewer,
          timestamp: new Date().toISOString(),
        },
      ],
    };

    this.reviewStore.set(screeningId, updated);
    return ok({ ...updated });
  }

  async submitClinicalReview(
    screeningId: string,
    review: ClinicalReviewSubmission
  ): Promise<ApiResponse<ReviewCase>> {
    await delay(600);

    const caseRes = await this.getReviewCase(screeningId);
    if (!caseRes.success || !caseRes.data) return fail('NOT_FOUND', 'Case not found', 'Review case not found.');

    const decisionLabel: Record<string, string> = {
      AGREE_WITH_AI: 'Agreed with AI',
      OVERRIDE_AI: 'Overrode AI result',
      UNABLE_TO_GRADE: 'Marked unable to grade',
      REFER_FURTHER: 'Referred for further evaluation',
    };

    const now = new Date().toISOString();
    const updated: ReviewCase = {
      ...caseRes.data,
      reviewStatus: 'COMPLETED',
      clinicalDecision: review.clinicalDecision,
      clinicianGrade: review.clinicianGrade,
      reviewer: review.reviewer,
      reviewNotes: review.reviewNotes,
      reviewedAt: now,
      auditEvents: [
        ...caseRes.data.auditEvents,
        {
          id: `evt-review-${Date.now()}`,
          event: `Clinical review completed — ${decisionLabel[review.clinicalDecision] ?? review.clinicalDecision}`,
          actorType: 'CLINICIAN',
          actor: review.reviewer,
          timestamp: now,
        },
      ],
    };

    this.reviewStore.set(screeningId, updated);

    // Sync back to sessionStore so result page shows completion
    const sessionScreening = this.sessionStore.get(screeningId);
    if (sessionScreening) {
      const statusMap: Record<string, import('@/types/screening').ReviewStatus> = {
        AGREE_WITH_AI: 'AGREED',
        OVERRIDE_AI: 'OVERRIDDEN',
        UNABLE_TO_GRADE: 'OVERRIDDEN',
        REFER_FURTHER: 'SPECIALIST_REQUESTED',
      };
      
      this.sessionStore.set(screeningId, {
        ...sessionScreening,
        clinicalReview: {
          reviewer: review.reviewer,
          reviewStatus: statusMap[review.clinicalDecision] ?? 'AGREED',
          reviewNotes: review.reviewNotes,
          clinicalAssessment: review.clinicianGrade ? String(review.clinicianGrade) : undefined,
          timestamp: now,
        }
      });
    }

    return ok({ ...updated });
  }

  async getReviewQueueSummary(): Promise<ApiResponse<ReviewQueueSummary>> {
    await delay(150);

    // Compute from live store so it reflects in-session submissions
    const cases = Array.from(this.reviewStore.values());
    const today = new Date().toDateString();
    const summary: ReviewQueueSummary = {
      pendingReview: cases.filter((c) => c.reviewStatus === 'PENDING').length,
      highPriority: cases.filter((c) => c.priority === 'HIGH' && c.reviewStatus === 'PENDING').length,
      reviewedToday: cases.filter(
        (c) => c.reviewedAt && new Date(c.reviewedAt).toDateString() === today
      ).length,
      referableCases: cases.filter((c) => c.referralStatus === 'REFERABLE').length,
    };

    return ok(summary);
  }

  // ── Patient History ─────────────────────────────────────────────────────────

  async getPatients(query?: string): Promise<ApiResponse<import('@/types/patient').PatientSummary[]>> {
    await delay(300);
    const { DEMO_PATIENT_SUMMARIES } = await import('@/mock/demoData');
    
    let results = [...DEMO_PATIENT_SUMMARIES];
    if (query) {
      const q = query.toLowerCase();
      results = results.filter(
        (p) =>
          p.patientId.toLowerCase().includes(q) ||
          (p.name && p.name.toLowerCase().includes(q))
      );
    }
    return ok(results);
  }

  async getPatient(patientId: string): Promise<ApiResponse<import('@/types/patient').Patient>> {
    await delay(200);
    const { DEMO_PATIENTS } = await import('@/mock/demoData');
    
    const patient = DEMO_PATIENTS.find((p) => p.patientId === patientId);
    if (!patient) return fail('NOT_FOUND', 'Patient record not found', 'Patient not found.');
    return ok(patient);
  }

  async getPatientScreeningHistory(
    patientId: string,
    filters?: import('@/types/patient').PatientHistoryFilters
  ): Promise<ApiResponse<ReviewCase[]>> {
    await delay(250);
    
    // Use the live reviewStore to reflect newly created reviews in the session
    const allCases = Array.from(this.reviewStore.values());
    let history = allCases.filter((c) => c.patientId === patientId);

    // Apply filters
    if (filters?.eye && filters.eye !== 'ALL') {
      history = history.filter((c) => c.eye === filters.eye);
    }
    if (filters?.status && filters.status !== 'ALL') {
      if (filters.status === 'UNGRADABLE') {
        history = history.filter((c) => c.qualityStatus === 'UNGRADABLE');
      } else if (filters.status === 'REFERABLE' || filters.status === 'NON-REFERABLE') {
        history = history.filter((c) => c.referralStatus === filters.status);
      } else if (filters.status === 'PENDING_REVIEW') {
        history = history.filter((c) => c.reviewStatus === 'PENDING');
      } else if (filters.status === 'REVIEWED') {
        history = history.filter((c) => c.reviewStatus === 'COMPLETED');
      }
    }

    // Default sorting: Newest first
    history.sort((a, b) => new Date(b.screeningTimestamp).getTime() - new Date(a.screeningTimestamp).getTime());

    return ok(history);
  }

  // ── Reports ─────────────────────────────────────────────────────────────────

  async getReports(filters?: import('@/types/report').ReportFilters): Promise<ApiResponse<ReviewCase[]>> {
    await delay(300);
    
    let reports = Array.from(this.reviewStore.values());

    if (filters?.search) {
      const q = filters.search.toLowerCase();
      reports = reports.filter(
        (r) =>
          r.screeningId.toLowerCase().includes(q) ||
          r.patientId.toLowerCase().includes(q) ||
          (r.patientName && r.patientName.toLowerCase().includes(q))
      );
    }

    if (filters?.status && filters.status !== 'ALL') {
      if (filters.status === 'UNGRADABLE') {
        reports = reports.filter((r) => r.qualityStatus === 'UNGRADABLE');
      } else if (filters.status === 'REFERABLE' || filters.status === 'NON-REFERABLE') {
        reports = reports.filter((r) => r.referralStatus === filters.status);
      } else if (filters.status === 'PENDING_REVIEW') {
        reports = reports.filter((r) => r.reviewStatus === 'PENDING');
      } else if (filters.status === 'REVIEWED') {
        reports = reports.filter((r) => r.reviewStatus === 'COMPLETED');
      }
    }

    // Default sorting: Newest first
    reports.sort((a, b) => new Date(b.screeningTimestamp).getTime() - new Date(a.screeningTimestamp).getTime());

    return ok(reports);
  }

  async getReport(screeningId: string): Promise<ApiResponse<ReviewCase>> {
    return this.getReviewCase(screeningId);
  }

  // ── Analytics ───────────────────────────────────────────────────────────────

  async getValidationMetrics(): Promise<ApiResponse<import('@/types/analytics').ValidationMetrics>> {
    await delay(100);
    return ok({
      accuracy: 0.825,
      sensitivity: 0.8712,
      specificity: 0.962,
      targetSensitivity: 0.90,
      targetSpecificity: 0.85,
      dataset: 'APTOS 2019 (Demo Subset, 5-class DR)',
    });
  }

  async getAnalytics(timeRange: 'today' | '7days' | '30days' | 'all'): Promise<ApiResponse<import('@/types/analytics').AnalyticsSummary>> {
    await delay(400);

    const now = Date.now();
    let cutoff = 0;
    if (timeRange === 'today') cutoff = now - 24 * 60 * 60 * 1000;
    else if (timeRange === '7days') cutoff = now - 7 * 24 * 60 * 60 * 1000;
    else if (timeRange === '30days') cutoff = now - 30 * 24 * 60 * 60 * 1000;

    const allCases = Array.from(this.reviewStore.values());
    const filteredCases = allCases.filter((c) => new Date(c.screeningTimestamp).getTime() >= cutoff);

    // Compute aggregations
    const drDistribution: Record<number, number> = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0 };
    const referralDistribution = { referable: 0, nonReferable: 0, ungradable: 0 };
    const qualityGate = { totalReceived: filteredCases.length, good: 0, borderline: 0, enhanced: 0, ungradable: 0 };
    const reviewActivity = { pending: 0, inReview: 0, completed: 0, completionRate: 0 };
    const agreement = { agreed: 0, overridden: 0, unableToGrade: 0, totalCompleted: 0 };
    const overrides: Array<{
      screeningId: string;
      aiGrade: number;
      clinicianGrade: number;
      diff: number;
    }> = [];
    const confidenceDistribution = { '<70%': 0, '70-79%': 0, '80-89%': 0, '90-100%': 0 };

    for (const c of filteredCases) {
      // Quality
      if (c.qualityStatus === 'GOOD') qualityGate.good++;
      else if (c.qualityStatus === 'BORDERLINE') {
        qualityGate.borderline++;
        qualityGate.enhanced++;
      }
      else if (c.qualityStatus === 'UNGRADABLE') qualityGate.ungradable++;

      // Grades and Referrals
      if (c.qualityStatus === 'UNGRADABLE') {
        referralDistribution.ungradable++;
      } else {
        if (c.predictedLevel !== null) drDistribution[c.predictedLevel]++;
        if (c.referralStatus === 'REFERABLE') referralDistribution.referable++;
        else referralDistribution.nonReferable++;

        // Confidence
        if (c.confidence !== null) {
          const conf = c.confidence * 100;
          if (conf < 70) confidenceDistribution['<70%']++;
          else if (conf < 80) confidenceDistribution['70-79%']++;
          else if (conf < 90) confidenceDistribution['80-89%']++;
          else confidenceDistribution['90-100%']++;
        }
      }

      // Reviews
      if (c.reviewStatus === 'PENDING') reviewActivity.pending++;
      else if (c.reviewStatus === 'IN_REVIEW') reviewActivity.inReview++;
      else if (c.reviewStatus === 'COMPLETED') {
        reviewActivity.completed++;
        agreement.totalCompleted++;

        if (c.clinicalDecision === 'AGREE_WITH_AI') agreement.agreed++;
        else if (c.clinicalDecision === 'UNABLE_TO_GRADE') agreement.unableToGrade++;
        else if (c.clinicalDecision === 'OVERRIDE_AI') {
          agreement.overridden++;
          if (c.predictedLevel !== null && c.clinicianGrade !== undefined && typeof c.clinicianGrade === 'number') {
            overrides.push({
              screeningId: c.screeningId,
              aiGrade: c.predictedLevel,
              clinicianGrade: c.clinicianGrade,
              diff: Math.abs(c.predictedLevel - c.clinicianGrade),
            });
          }
        }
      }
    }

    if (reviewActivity.completed + reviewActivity.pending > 0) {
      reviewActivity.completionRate = reviewActivity.completed / (reviewActivity.completed + reviewActivity.pending);
    }

    filteredCases.sort((a, b) => new Date(b.screeningTimestamp).getTime() - new Date(a.screeningTimestamp).getTime());
    const recentActivity = filteredCases.slice(0, 5);

    return ok({
      totalScreenings: filteredCases.length,
      referableCases: referralDistribution.referable,
      pendingReviews: reviewActivity.pending,
      ungradableImages: qualityGate.ungradable,
      clinicalReviewsCompleted: reviewActivity.completed,
      drDistribution,
      referralDistribution,
      qualityGate,
      reviewActivity,
      agreement,
      overrides,
      confidenceDistribution,
      recentActivity,
    });
  }
}

// ─── API Service ──────────────────────────────────────────────────────────────

interface BackendScreeningPayload {
  screeningId: string;
  status: 'COMPLETED' | 'UNGRADABLE' | 'ERROR';
  quality: {
    status: 'GOOD' | 'BORDERLINE' | 'UNGRADABLE';
    score: number;
    focusScore: number;
    illuminationScore: number;
    fovScore: number;
    fovFraction: number;
    action: 'PROCEED' | 'ENHANCE' | 'RECAPTURE';
    message: string;
  };
  processedImage?: string | null;
  aiResult?: {
    predictedLevel: 0 | 1 | 2 | 3 | 4;
    predictedClass: 'No DR' | 'Mild DR' | 'Moderate DR' | 'Severe DR' | 'Proliferative DR';
    confidence: number;
    referable: boolean;
    referralStatus: 'REFERABLE' | 'NON-REFERABLE';
    recommendation: string;
  } | null;
  explainability?: {
    type: string;
    image: string;
  } | null;
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
    reader.onerror = () => resolve('');
    reader.readAsDataURL(file);
  });
}

function mapQualityScoreStatus(score: number): 'GOOD' | 'BORDERLINE' | 'UNGRADABLE' {
  if (score >= 0.7) return 'GOOD';
  if (score >= 0.4) return 'BORDERLINE';
  return 'UNGRADABLE';
}

export class ApiScreeningService extends MockScreeningService implements IScreeningService {
  private apiUrl: string;
  private rawCache = new Map<string, BackendScreeningPayload>();
  private fileToId = new WeakMap<File, string>();
  private apiResults = new Map<string, ScreeningResult>();

  constructor() {
    super();
    this.apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
  }

  private saveResultToStorage(result: ScreeningResult) {
    this.apiResults.set(result.screeningId, result);
    if (typeof window !== 'undefined') {
      try {
        window.sessionStorage.setItem(
          `netramitra_api_result_${result.screeningId}`,
          JSON.stringify(result)
        );
      } catch {}
    }
  }

  private loadResultFromStorage(screeningId: string): ScreeningResult | null {
    const mem = this.apiResults.get(screeningId);
    if (mem) return mem;
    if (typeof window !== 'undefined') {
      try {
        const raw = window.sessionStorage.getItem(`netramitra_api_result_${screeningId}`);
        if (raw) {
          const parsed = JSON.parse(raw) as ScreeningResult;
          this.apiResults.set(screeningId, parsed);
          return parsed;
        }
      } catch {}
    }
    return null;
  }

  private async postScreening(
    imageFile: File,
    patientData: PatientFormData
  ): Promise<ApiResponse<BackendScreeningPayload>> {
    try {
      const formData = new FormData();
      formData.append('image', imageFile);
      if (patientData.patientId) formData.append('patient_id', patientData.patientId);
      if (patientData.eye) formData.append('eye', patientData.eye);

      const response = await fetch(`${this.apiUrl}/api/v1/screenings`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        let errorMsg = `Screening API error (${response.status})`;
        try {
          const errorData = (await response.json()) as { detail?: string };
          errorMsg = errorData.detail || errorMsg;
        } catch {}
        return fail('API_ERROR', errorMsg, errorMsg);
      }

      const data = (await response.json()) as BackendScreeningPayload;
      this.rawCache.set(data.screeningId, data);
      this.fileToId.set(imageFile, data.screeningId);
      return ok(data);
    } catch {
      return fail(
        'NETWORK_ERROR',
        'Network error connecting to the screening API.',
        'Unable to reach the screening backend. Please check that the API server is running.'
      );
    }
  }

  override async assessQuality(
    imageFile: File,
    patientData: PatientFormData
  ): Promise<ApiResponse<QualityAssessment>> {
    if (!imageFile) {
      return fail('NO_IMAGE', 'No image provided', 'Please upload a retinal image to begin screening.');
    }

    const res = await this.postScreening(imageFile, patientData);
    if (!res.success || !res.data) {
      return fail(
        res.error?.code ?? 'API_ERROR',
        res.error?.message ?? 'Screening API failed',
        res.error?.userMessage ?? 'Screening API failed'
      );
    }

    const q = res.data.quality;
    const action: QualityAssessment['action'] =
      q.action === 'RECAPTURE'
        ? 'RECAPTURE'
        : q.action === 'ENHANCE'
          ? 'ENHANCE_AND_PROCEED'
          : 'PROCEED';

    const assessment: QualityAssessment = {
      screeningId: res.data.screeningId,
      overallStatus: q.status,
      overallScore: q.score,
      focusScore: q.focusScore,
      focusStatus: mapQualityScoreStatus(q.focusScore),
      illuminationScore: q.illuminationScore,
      illuminationStatus: mapQualityScoreStatus(q.illuminationScore),
      fieldOfViewScore: q.fovScore,
      fieldOfViewStatus: mapQualityScoreStatus(q.fovScore),
      action,
      wasEnhanced: q.action === 'ENHANCE',
      message: q.message || 'Image quality assessed.',
      recaptureGuidance:
        q.status === 'UNGRADABLE'
          ? [q.message || 'Image quality is insufficient for grading. Please recapture.']
          : undefined,
    };

    return ok(assessment);
  }

  override async startScreening(
    imageFile: File,
    patientData: PatientFormData,
    quality: QualityAssessment
  ): Promise<ApiResponse<ScreeningResult>> {
    let payload = this.rawCache.get(quality.screeningId);
    if (!payload) {
      const existingId = this.fileToId.get(imageFile);
      if (existingId) payload = this.rawCache.get(existingId);
    }

    if (!payload) {
      const res = await this.postScreening(imageFile, patientData);
      if (!res.success || !res.data) {
        return fail(
          res.error?.code ?? 'API_ERROR',
          res.error?.message ?? 'Screening API failed',
          res.error?.userMessage ?? 'Screening API failed'
        );
      }
      payload = res.data;
    }

    if (payload.status === 'UNGRADABLE' || !payload.aiResult) {
      return fail(
        'UNGRADABLE',
        'Image is ungradable',
        payload.quality.message || 'Image could not be graded. Please recapture.'
      );
    }

    const originalDataUrl = (await fileToDataUrl(imageFile)) || payload.processedImage || undefined;

    const result: ScreeningResult = {
      screeningId: payload.screeningId,
      patientId: patientData.patientId || 'PT-UNKNOWN',
      eye: (patientData.eye as 'LEFT' | 'RIGHT') || 'LEFT',
      timestamp: new Date().toISOString(),
      predictedLevel: payload.aiResult.predictedLevel,
      predictedClass: payload.aiResult.predictedClass,
      confidence: payload.aiResult.confidence,
      referralStatus: payload.aiResult.referralStatus,
      recommendation: payload.aiResult.recommendation,
      qualityStatus: payload.quality.status,
      qualityScore: payload.quality.score,
      wasEnhanced: payload.quality.action === 'ENHANCE',
      qualityDetail: {
        focusScore: payload.quality.focusScore,
        focusStatus: mapQualityScoreStatus(payload.quality.focusScore),
        illuminationScore: payload.quality.illuminationScore,
        illuminationStatus: mapQualityScoreStatus(payload.quality.illuminationScore),
        fieldOfViewScore: payload.quality.fovScore,
        fieldOfViewStatus: mapQualityScoreStatus(payload.quality.fovScore),
      },
      hasGradCAM: Boolean(payload.explainability?.image),
      gradCAMUrl: payload.explainability?.image || undefined,
      originalImageUrl: originalDataUrl,
      enhancedImageUrl: payload.processedImage || undefined,
    };

    this.saveResultToStorage(result);
    return ok(result);
  }

  override async getScreeningResult(
    screeningId: string
  ): Promise<ApiResponse<ScreeningResult>> {
    const stored = this.loadResultFromStorage(screeningId);
    if (stored) return ok(stored);
    return fail(
      'NOT_FOUND',
      `Screening ${screeningId} not found`,
      'Screening result was not found in this session. Please run a new screening.'
    );
  }
}

// ─── Singleton export ─────────────────────────────────────────────────────────

const mode = process.env.NEXT_PUBLIC_SCREENING_MODE || 'mock';
export const screeningService: IScreeningService = mode === 'api' ? new ApiScreeningService() : new MockScreeningService();
