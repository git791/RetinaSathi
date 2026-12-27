'use client';
/**
 * Report Detail Page — NetraMitra
 * Route: /reports/[id]
 */
import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, Printer, AlertCircle, FileText, Activity } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { DemoBadge, ReferralBadge, QualityBadge, DRLevelBadge } from '@/components/ui/StatusBadge';
import { ReviewCaseStatusBadge } from '@/components/review/ReviewStatusBadge';
import { PageLoading } from '@/components/ui/LoadingState';
import { GradCAMViewer } from '@/components/screening/GradCAMViewer';
import { AuditTrail } from '@/components/review/AuditTrail';
import { screeningService } from '@/services/screeningService';
import type { ReviewCase } from '@/types/review';
import { CLINICAL_DECISION_LABELS, CLINICIAN_GRADE_OPTIONS } from '@/types/review';
import { DR_CLASS_MAP } from '@/types/screening';

export default function ReportDetailPage() {
  const params = useParams<{ id: string }>();
  const reportId = params.id.replace('SCR', 'RPT');
  const screeningId = params.id;

  const [report, setReport] = useState<ReviewCase | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(async () => {
      try {
        const res = await screeningService.getReport(screeningId);
        if (cancelled) return;
        if (res.success && res.data) {
          setReport(res.data);
        } else {
          setError(res.error?.userMessage ?? 'Report not found.');
        }
      } catch {
        if (!cancelled) setError('An unexpected error occurred.');
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [screeningId]);

  const handlePrint = () => {
    window.print();
  };

  const breadcrumbs = [
    { label: 'Overview', href: '/dashboard' },
    { label: 'Reports', href: '/reports' },
    { label: reportId },
  ];

  if (isLoading) {
    return (
      <AppShell breadcrumbs={breadcrumbs} systemStatus="demo">
        <PageLoading message="Loading report…" />
      </AppShell>
    );
  }

  if (error || !report) {
    return (
      <AppShell breadcrumbs={breadcrumbs} systemStatus="demo">
        <Card className="flex flex-col items-center py-12 gap-4 text-center max-w-md mx-auto mt-10">
          <div className="w-12 h-12 rounded-full bg-[#FEE2E2] flex items-center justify-center">
            <AlertCircle size={22} className="text-[#B91C1C]" />
          </div>
          <h2 className="text-base font-bold text-[#102A43]">Report not found</h2>
          <p className="text-sm text-[#52606D] font-clinical">{error}</p>
          <Link href="/reports" tabIndex={-1}>
            <Button variant="primary" size="md" leftIcon={<FileText size={16} />}>
              Return to Reports
            </Button>
          </Link>
        </Card>
      </AppShell>
    );
  }

  const isUngradable = report.qualityStatus === 'UNGRADABLE';
  const isReviewed = report.reviewStatus === 'COMPLETED';

  return (
    <AppShell breadcrumbs={breadcrumbs} systemStatus="demo">
      {/* ── Top actions (Hidden in print) ─────────────────────────────────── */}
      <div className="print:hidden">
        <PageHeader
          title={`Screening Report: ${reportId}`}
          subtitle="AI-assisted retinal screening report"
          actions={
            <div className="flex items-center gap-3">
              <DemoBadge />
              <Button
                variant="primary"
                size="sm"
                leftIcon={<Printer size={14} />}
                onClick={handlePrint}
              >
                Export Report
              </Button>
            </div>
          }
        />

        {/* Action Links */}
        <div className="mb-6 flex flex-wrap items-center gap-3">
          <Link href="/reports" tabIndex={-1}>
            <Button variant="outline" size="sm" leftIcon={<ArrowLeft size={14} />}>
              Back to Reports
            </Button>
          </Link>
          <Link href={`/patients/${report.patientId}`} tabIndex={-1}>
            <Button variant="outline" size="sm">
              Patient History
            </Button>
          </Link>
          <Link href={`/screening/${report.screeningId}/result`} tabIndex={-1}>
            <Button variant="outline" size="sm">
              Open Screening
            </Button>
          </Link>
          <Link href={`/review/${report.screeningId}`} tabIndex={-1}>
            <Button variant={isReviewed ? 'outline' : 'primary'} size="sm">
              {isReviewed ? 'View Clinical Review' : 'Open Clinical Review'}
            </Button>
          </Link>
        </div>
      </div>

      {/* ── PRINT-SPECIFIC BRANDING ───────────────────────────────────────── */}
      <div className="hidden print:block mb-8 border-b-2 border-[#12304A] pb-4">
        <h1 className="text-2xl font-bold text-[#12304A]">NetraMitra</h1>
        <p className="text-sm text-[#52606D]">Explainable AI Retinal Screening Report</p>
        <p className="text-[10px] text-[#B45309] font-bold mt-2 uppercase tracking-widest border border-[#B45309] inline-block px-2 py-0.5">
          DEMONSTRATION REPORT
        </p>
      </div>

      {/* ── REPORT CONTENT ────────────────────────────────────────────────── */}
      <div className="max-w-4xl mx-auto space-y-6 print:space-y-4 print:text-sm">
        
        {/* Clinical Disclaimer */}
        <div className="px-4 py-3 rounded-[8px] bg-[#EEF4F9] border border-[#D9E2EC] text-[#102A43] text-sm font-clinical print:border-black print:bg-white">
          <p className="font-bold mb-1">AI-assisted screening report</p>
          <p className="text-xs text-[#52606D]">Automated results are intended to support screening and clinical review and do not replace professional clinical judgment.</p>
        </div>

        {/* Patient / Screening Info */}
        <Card>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 print:grid-cols-4">
            <div>
              <p className="text-xs text-[#7B8794] uppercase font-bold tracking-widest">Patient Name</p>
              <p className="font-medium text-[#102A43]">{report.patientName ?? report.patientId}</p>
              <p className="text-xs text-[#52606D]">{report.patientId}</p>
            </div>
            <div>
              <p className="text-xs text-[#7B8794] uppercase font-bold tracking-widest">Eye</p>
              <p className="font-medium text-[#102A43]">{report.eye === 'RIGHT' ? 'Right Eye' : 'Left Eye'}</p>
            </div>
            <div>
              <p className="text-xs text-[#7B8794] uppercase font-bold tracking-widest">Report ID</p>
              <p className="font-medium font-mono text-[#0F766E] text-sm">{reportId}</p>
              <p className="text-xs text-[#52606D] font-mono">{report.screeningId}</p>
            </div>
            <div>
              <p className="text-xs text-[#7B8794] uppercase font-bold tracking-widest">Screening Date</p>
              <p className="font-medium text-[#102A43]">{new Date(report.screeningTimestamp).toLocaleDateString()}</p>
              <p className="text-xs text-[#52606D]">{new Date(report.screeningTimestamp).toLocaleTimeString()}</p>
            </div>
          </div>
        </Card>

        {/* Report Summary */}
        <Card padding="md" className="bg-[#F7FAFC] border-[#0F766E]/20">
          <h2 className="text-[10px] font-bold uppercase tracking-widest text-[#7B8794] mb-3">Screening Outcome</h2>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            {isUngradable ? (
              <span className="text-sm font-bold text-[#B91C1C]">Image Not Gradable</span>
            ) : (
              <>
                <DRLevelBadge level={report.predictedLevel!} showClass size="md" />
                <ReferralBadge status={report.referralStatus!} size="md" />
                <span className="text-sm font-semibold text-[#102A43]">
                  {((report.confidence ?? 0) * 100).toFixed(1)}% Model Confidence
                </span>
              </>
            )}
            <div className="w-px h-6 bg-[#D9E2EC] hidden md:block" aria-hidden />
            <div className="flex items-center gap-2 text-sm">
              <span className="text-[#52606D]">Clinical Review:</span>
              <ReviewCaseStatusBadge status={report.reviewStatus} size="sm" />
            </div>
            <div className="w-px h-6 bg-[#D9E2EC] hidden md:block" aria-hidden />
            <div className="flex items-center gap-2 text-sm">
              <span className="text-[#52606D]">Image Quality:</span>
              <QualityBadge status={report.qualityStatus} size="sm" />
            </div>
          </div>
        </Card>

        {/* Core Results (3-layer separation) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 print:grid-cols-3 print:gap-4 print:break-inside-avoid">
          {/* Layer 1: AI Prediction */}
          <Card padding="md" className="border-t-4 border-t-[#0369A1]">
            <h3 className="text-xs uppercase font-bold tracking-widest text-[#7B8794] mb-3">AI Prediction</h3>
            {isUngradable ? (
              <div className="mt-2">
                <p className="text-lg font-bold text-[#B91C1C]">Image Not Gradable</p>
                <p className="text-sm text-[#52606D] mt-1">AI screening was not performed because the image did not meet quality requirements.</p>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <DRLevelBadge level={report.predictedLevel!} showClass size="md" />
                  <p className="text-xs text-[#52606D] font-clinical mt-2">Predicted DR Grade</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-[#102A43]">
                    {((report.confidence ?? 0) * 100).toFixed(1)}%
                  </p>
                  <p className="text-xs text-[#52606D] font-clinical">Model Confidence</p>
                </div>
              </div>
            )}
          </Card>

          {/* Layer 2: Referral & Quality */}
          <Card padding="md" className="border-t-4 border-t-[#0F766E]">
            <h3 className="text-xs uppercase font-bold tracking-widest text-[#7B8794] mb-3">Recommendation</h3>
            <div className="space-y-4">
              <div>
                {isUngradable ? (
                  <p className="font-bold text-[#B91C1C]">Recapture Recommended</p>
                ) : (
                  <ReferralBadge status={report.referralStatus!} size="md" />
                )}
                <p className="text-xs text-[#52606D] font-clinical mt-1">Referral Recommendation</p>
              </div>
              <div className="pt-3 border-t border-[#D9E2EC]">
                <QualityBadge status={report.qualityStatus} size="sm" />
                {report.qualityDetail && (
                  <div className="mt-2 grid grid-cols-2 gap-1 text-[11px] text-[#52606D]">
                    <p>Focus: {report.qualityDetail.focusStatus}</p>
                    <p>Illumination: {report.qualityDetail.illuminationStatus}</p>
                  </div>
                )}
              </div>
            </div>
          </Card>

          {/* Layer 3: Clinical Review */}
          <Card padding="md" className="border-t-4 border-t-[#12304A]">
            <h3 className="text-xs uppercase font-bold tracking-widest text-[#7B8794] mb-3">Clinical Review</h3>
            <ReviewCaseStatusBadge status={report.reviewStatus} size="md" />
            
            {report.reviewStatus === 'COMPLETED' ? (
              <div className="mt-4 space-y-3">
                <div>
                  <p className="text-sm font-semibold text-[#102A43]">
                    {report.clinicalDecision ? CLINICAL_DECISION_LABELS[report.clinicalDecision] : 'Completed'}
                  </p>
                  <p className="text-xs text-[#52606D]">Decision</p>
                </div>
                {report.clinicalDecision === 'OVERRIDE_AI' && report.clinicianGrade !== undefined && (
                  <div>
                    <span className="inline-flex items-center px-2 py-1 rounded-[4px] bg-[#EEF4F9] text-[#0369A1] text-xs font-bold font-clinical border border-[#BDE0FE]">
                      {CLINICIAN_GRADE_OPTIONS.find((o) => String(o.value) === String(report.clinicianGrade))?.label}
                    </span>
                    <p className="text-xs text-[#52606D] mt-1">Clinician-assigned grade</p>
                  </div>
                )}
                <div className="pt-3 border-t border-[#D9E2EC]">
                  <p className="text-xs font-medium text-[#102A43]">{report.reviewer}</p>
                  <p className="text-[11px] text-[#7B8794]">Reviewer</p>
                </div>
              </div>
            ) : (
              <p className="text-sm text-[#B45309] font-clinical mt-4">Clinical review pending.</p>
            )}
          </Card>
        </div>

        {/* Review Notes (if present) */}
        {report.reviewStatus === 'COMPLETED' && report.reviewNotes && (
          <Card padding="md" className="print:break-inside-avoid">
            <h3 className="text-xs uppercase font-bold tracking-widest text-[#7B8794] mb-2">Reviewer Notes</h3>
            <p className="text-sm text-[#102A43] font-clinical italic">{report.reviewNotes}</p>
          </Card>
        )}

        {/* Image Section */}
        <Card padding="none" className="overflow-hidden print:break-inside-avoid">
          <div className="p-4 border-b border-[#D9E2EC]">
            <h3 className="text-xs uppercase font-bold tracking-widest text-[#7B8794]">Retinal Image & Model Attention</h3>
          </div>
          <div className="h-[400px] w-full bg-black relative print:h-[500px]">
            {/* The GradCAM viewer works well here. We disable its internal controls in print via CSS in the layout if needed, 
                or just let it show the active tab. */}
            <GradCAMViewer
              originalUrl={report.originalImageUrl ?? '/placeholder-fundus.jpg'}
              enhancedUrl={report.enhancedImageUrl}
              gradCAMUrl={report.gradCAMUrl}
              wasEnhanced={report.wasEnhanced ?? false}
            />
          </div>
        </Card>

        {/* Audit Trail */}
        <Card padding="md" className="print:break-inside-avoid">
          <h3 className="text-xs uppercase font-bold tracking-widest text-[#7B8794] mb-4">Audit Trail</h3>
          <AuditTrail events={report.auditEvents} />
        </Card>

      </div>
    </AppShell>
  );
}
