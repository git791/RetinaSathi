'use client';
/**
 * Clinical Review Page — NetraMitra
 * Route: /review/[id]
 *
 * The human-in-the-loop clinical review workspace.
 *
 * Layout: two-column desktop
 *   Left  — retinal image viewer (GradCAMViewer)
 *   Right — AI result + review form + audit trail
 *
 * Three-layer model strictly enforced:
 *   1. AI Prediction (immutable — shown read-only)
 *   2. Referral Recommendation (immutable — shown read-only)
 *   3. Human Clinical Decision (recorded via ClinicalReviewForm)
 *
 * NEVER merge these or label them as a single "diagnosis".
 */

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  CheckCircle,
  AlertCircle,
  ClipboardList,
  ScanLine,
  Info,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { DemoBadge, DRLevelBadge } from '@/components/ui/StatusBadge';
import { PageLoading } from '@/components/ui/LoadingState';
import { GradCAMViewer } from '@/components/screening/GradCAMViewer';
import { AIResultPanel } from '@/components/review/AIResultPanel';
import { ClinicalReviewForm, EMPTY_REVIEW_FORM, isReviewFormValid, validateReviewForm } from '@/components/review/ClinicalReviewForm';
import { AuditTrail } from '@/components/review/AuditTrail';
import { ReviewCaseStatusBadge } from '@/components/review/ReviewStatusBadge';
import { screeningService } from '@/services/screeningService';
import type { ReviewCase } from '@/types/review';
import type { ReviewFormState } from '@/components/review/ClinicalReviewForm';
import { CLINICAL_DECISION_LABELS, CLINICIAN_GRADE_OPTIONS } from '@/types/review';

// ─── Completed Review Display ─────────────────────────────────────────────────

const CompletedReviewPanel: React.FC<{ reviewCase: ReviewCase }> = ({ reviewCase }) => {
  const gradeLabel = reviewCase.clinicianGrade !== undefined
    ? CLINICIAN_GRADE_OPTIONS.find((o) => String(o.value) === String(reviewCase.clinicianGrade))?.label
    : null;

  return (
    <section
      className="p-4 rounded-[12px] bg-[#DCFCE7] border border-[#86EFAC] space-y-3"
      role="region"
      aria-label="Completed clinical review"
    >
      <div className="flex items-center gap-2">
        <CheckCircle size={16} className="text-[#15803D]" aria-hidden />
        <p className="text-sm font-semibold text-[#15803D]">Clinical review recorded successfully.</p>
      </div>
      <p className="text-xs text-[#15803D] font-clinical">
        The AI result has been preserved alongside the clinical review.
      </p>

      <div className="space-y-2 pt-1 border-t border-[#86EFAC]">
        <div className="flex items-start justify-between gap-4">
          <span className="text-xs text-[#52606D]">Decision</span>
          <span className="text-xs font-semibold text-[#102A43] text-right">
            {reviewCase.clinicalDecision
              ? CLINICAL_DECISION_LABELS[reviewCase.clinicalDecision]
              : '—'}
          </span>
        </div>

        {reviewCase.clinicianGrade !== undefined && (
          <div className="flex items-start justify-between gap-4">
            <span className="text-xs text-[#52606D]">Clinician-assigned Grade</span>
            <span className="text-xs font-semibold text-[#102A43] text-right">
              {gradeLabel ?? String(reviewCase.clinicianGrade)}
            </span>
          </div>
        )}

        {reviewCase.reviewNotes && (
          <div className="pt-1">
            <p className="text-xs text-[#52606D] mb-0.5">Reviewer Notes</p>
            <p className="text-xs text-[#102A43] font-clinical bg-white rounded-[6px] px-3 py-2 border border-[#D9E2EC] leading-relaxed">
              {reviewCase.reviewNotes}
            </p>
          </div>
        )}

        <div className="flex items-start justify-between gap-4">
          <span className="text-xs text-[#52606D]">Reviewed by</span>
          <span className="text-xs font-semibold text-[#102A43]">{reviewCase.reviewer}</span>
        </div>
        {reviewCase.reviewedAt && (
          <div className="flex items-start justify-between gap-4">
            <span className="text-xs text-[#52606D]">Reviewed at</span>
            <span className="text-xs text-[#102A43]">
              {new Date(reviewCase.reviewedAt).toLocaleString()}
            </span>
          </div>
        )}
      </div>
    </section>
  );
};

// ─── Override comparison display ──────────────────────────────────────────────

const OverrideComparisonPanel: React.FC<{ reviewCase: ReviewCase }> = ({ reviewCase }) => {
  if (reviewCase.clinicalDecision !== 'OVERRIDE_AI') return null;

  const clinicianGradeLabel = reviewCase.clinicianGrade !== undefined
    ? CLINICIAN_GRADE_OPTIONS.find((o) => String(o.value) === String(reviewCase.clinicianGrade))?.label
    : 'Not specified';

  return (
    <div className="p-4 rounded-[12px] border border-[#D9E2EC] bg-[#F7FAFC] space-y-3">
      <p className="text-xs font-bold text-[#102A43] uppercase tracking-wide">Grade Comparison</p>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <p className="text-[11px] text-[#7B8794] mb-1">AI Prediction</p>
          {reviewCase.predictedLevel !== null ? (
            <DRLevelBadge level={reviewCase.predictedLevel} showClass size="sm" />
          ) : (
            <span className="text-xs text-[#7B8794]">Ungradable</span>
          )}
        </div>
        <div>
          <p className="text-[11px] text-[#7B8794] mb-1">Clinician Review</p>
          <span className="text-xs font-semibold text-[#0369A1]">{clinicianGradeLabel}</span>
        </div>
      </div>
      <p className="text-xs text-[#52606D] font-clinical">
        Review Decision: Override AI
      </p>
    </div>
  );
};

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function ClinicalReviewPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const screeningId = params.id;

  const [reviewCase, setReviewCase] = useState<ReviewCase | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formValues, setFormValues] = useState<ReviewFormState>(EMPTY_REVIEW_FORM);
  const [showErrors, setShowErrors] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const REVIEWER_NAME = 'Dr. Sharma'; // In real app: from auth context

  const breadcrumbs = [
    { label: 'Overview', href: '/dashboard' },
    { label: 'Review Queue', href: '/review' },
    { label: screeningId },
  ];

  // Load case
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setIsLoading(true);
      try {
        // Mark as IN_REVIEW when opened
        const startRes = await screeningService.startReview(screeningId, REVIEWER_NAME);
        if (cancelled) return;
        if (startRes.success && startRes.data) {
          setReviewCase(startRes.data);
        } else {
          setError(startRes.error?.userMessage ?? 'Could not load this review case.');
        }
      } catch {
        if (!cancelled) setError('An unexpected error occurred.');
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };
    load();
    return () => { cancelled = true; };
  }, [screeningId]);

  // If already completed — just load without startReview
  useEffect(() => {
    if (reviewCase?.reviewStatus === 'COMPLETED') {
      setSubmitSuccess(true);
    }
  }, [reviewCase]);

  const handleSubmit = useCallback(async () => {
    if (!reviewCase) return;

    setShowErrors(true);
    const errors = validateReviewForm(formValues);
    if (errors.length > 0) return;

    setIsSubmitting(true);
    try {
      const res = await screeningService.submitClinicalReview(screeningId, {
        reviewer: formValues.reviewer,
        clinicalDecision: formValues.clinicalDecision as import('@/types/review').ClinicalDecision,
        clinicianGrade: formValues.clinicianGrade
          ? (isNaN(Number(formValues.clinicianGrade))
            ? (formValues.clinicianGrade as import('@/types/review').ClinicianGrade)
            : (Number(formValues.clinicianGrade) as import('@/types/review').ClinicianGrade))
          : undefined,
        reviewNotes: formValues.reviewNotes || undefined,
      });

      if (res.success && res.data) {
        setReviewCase(res.data);
        setSubmitSuccess(true);
      } else {
        setError(res.error?.userMessage ?? 'Review submission failed. Please try again.');
      }
    } catch {
      setError('An unexpected error occurred during submission. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }, [reviewCase, formValues, screeningId]);

  // ── Loading ─────────────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <AppShell breadcrumbs={breadcrumbs} systemStatus="demo">
        <PageLoading message="Loading review case…" />
      </AppShell>
    );
  }

  // ── Error ───────────────────────────────────────────────────────────────────
  if (error && !reviewCase) {
    return (
      <AppShell breadcrumbs={breadcrumbs} systemStatus="demo">
        <Card className="flex flex-col items-center py-12 gap-4 text-center max-w-md mx-auto">
          <div className="w-12 h-12 rounded-full bg-[#FEE2E2] flex items-center justify-center">
            <AlertCircle size={22} className="text-[#B91C1C]" />
          </div>
          <h2 className="text-base font-bold text-[#102A43]">Case not available</h2>
          <p className="text-sm text-[#52606D] font-clinical">{error}</p>
          <Link href="/review" tabIndex={-1}>
            <Button variant="primary" size="md" leftIcon={<ClipboardList size={16} />}>
              Back to Review Queue
            </Button>
          </Link>
        </Card>
      </AppShell>
    );
  }

  if (!reviewCase) return null;

  const isUngradable = reviewCase.qualityStatus === 'UNGRADABLE';
  const isCompleted = reviewCase.reviewStatus === 'COMPLETED';

  return (
    <AppShell breadcrumbs={breadcrumbs} systemStatus="demo">
      <PageHeader
        title="Clinical Review"
        subtitle={`AI-assisted screening result · ${reviewCase.screeningId}`}
        actions={
          <div className="flex items-center gap-3">
            <DemoBadge />
            <ReviewCaseStatusBadge status={reviewCase.reviewStatus} size="md" />
            <Link href="/review" tabIndex={-1}>
              <Button variant="outline" size="sm" leftIcon={<ArrowLeft size={14} />}>
                Review Queue
              </Button>
            </Link>
          </div>
        }
      />

      {/* Case metadata strip */}
      <div className="mb-5 flex flex-wrap items-center gap-4 px-4 py-3 rounded-[10px] border border-[#D9E2EC] bg-white text-xs text-[#52606D]">
        <span><strong className="text-[#102A43]">Patient ID:</strong> {reviewCase.patientId}</span>
        {reviewCase.patientName && <span><strong className="text-[#102A43]">Name:</strong> {reviewCase.patientName}</span>}
        <span><strong className="text-[#102A43]">Eye:</strong> {reviewCase.eye === 'RIGHT' ? 'Right Eye' : 'Left Eye'}</span>
        <span>
          <strong className="text-[#102A43]">Screened:</strong>{' '}
          {new Date(reviewCase.screeningTimestamp).toLocaleString()}
        </span>
        {reviewCase.reviewer && isCompleted && (
          <span><strong className="text-[#102A43]">Reviewed by:</strong> {reviewCase.reviewer}</span>
        )}
      </div>

      {/* Error inline */}
      {error && (
        <div className="mb-4 flex items-center gap-2 px-4 py-3 rounded-[8px] bg-[#FEE2E2] border border-[#FECACA] text-sm text-[#B91C1C]">
          <AlertCircle size={15} />
          {error}
          <button className="ml-auto text-xs underline" onClick={() => setError(null)}>Dismiss</button>
        </div>
      )}

      {/* ── Main 2-column layout ───────────────────────────────────────────── */}
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_400px] gap-6 items-start">

        {/* LEFT — Image viewer */}
        <Card padding="md">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-[#102A43]">Retinal Image</h2>
            <span className="text-xs text-[#7B8794]">Grad-CAM · Classification explainability</span>
          </div>
          <GradCAMViewer
            originalUrl={reviewCase.originalImageUrl ?? '/placeholder-fundus.jpg'}
            enhancedUrl={reviewCase.enhancedImageUrl}
            gradCAMUrl={reviewCase.gradCAMUrl}
            wasEnhanced={reviewCase.wasEnhanced}
          />
          <p className="mt-3 text-xs text-[#7B8794] font-clinical">
            ℹ "Model Attention" highlights image regions that influenced the prediction.
            This is not lesion segmentation — do not interpret highlighted areas as confirmed pathology.
          </p>
        </Card>

        {/* RIGHT — AI result + review form */}
        <div className="space-y-4">

          {/* AI Result Panel */}
          <Card padding="md">
            <AIResultPanel reviewCase={reviewCase} />
          </Card>

          {/* Override comparison (only after completion) */}
          {isCompleted && reviewCase.clinicalDecision === 'OVERRIDE_AI' && (
            <Card padding="md">
              <OverrideComparisonPanel reviewCase={reviewCase} />
            </Card>
          )}

          {/* Review Form OR Completed Panel */}
          <Card padding="md">
            {submitSuccess || isCompleted ? (
              <div className="space-y-4">
                <CompletedReviewPanel reviewCase={reviewCase} />
                <div className="flex gap-3">
                  <Link href="/review" tabIndex={-1} className="flex-1">
                    <Button variant="primary" size="md" fullWidth leftIcon={<ClipboardList size={15} />}>
                      Return to Queue
                    </Button>
                  </Link>
                  <Link href="/screening/new" tabIndex={-1} className="flex-1">
                    <Button variant="outline" size="md" fullWidth leftIcon={<ScanLine size={15} />}>
                      New Screening
                    </Button>
                  </Link>
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                <ClinicalReviewForm
                  values={formValues}
                  onChange={setFormValues}
                  showErrors={showErrors}
                  disabled={isSubmitting}
                  isUngradable={isUngradable}
                />

                {/* Validation summary */}
                {showErrors && !isReviewFormValid(formValues) && (
                  <div
                    className="flex items-start gap-2 px-3 py-2.5 rounded-[8px] bg-[#FEE2E2] border border-[#FECACA] text-[#B91C1C]"
                    role="alert"
                  >
                    <AlertCircle size={14} className="shrink-0 mt-0.5" />
                    <ul className="text-xs space-y-0.5">
                      {validateReviewForm(formValues).map((e, i) => (
                        <li key={i}>{e}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Submit */}
                <Button
                  variant="primary"
                  size="lg"
                  fullWidth
                  leftIcon={<CheckCircle size={18} />}
                  onClick={handleSubmit}
                  isLoading={isSubmitting}
                  aria-label="Submit clinical review decision"
                >
                  Submit Clinical Review
                </Button>

                {/* Clinical disclaimer */}
                <div className="flex items-start gap-2 px-3 py-2.5 rounded-[8px] bg-[#E0F2FE] border border-[#7DD3FC]">
                  <Info size={13} className="text-[#0369A1] shrink-0 mt-0.5" aria-hidden />
                  <p className="text-xs text-[#0369A1] font-clinical leading-relaxed">
                    By submitting, you confirm that you have reviewed the AI-assisted screening result
                    and are recording your independent clinical assessment. The original AI prediction
                    will remain preserved in the audit trail.
                  </p>
                </div>
              </div>
            )}
          </Card>

          {/* Audit trail */}
          <Card padding="md">
            <AuditTrail events={reviewCase.auditEvents} />
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
