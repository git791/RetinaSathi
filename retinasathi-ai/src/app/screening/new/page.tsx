'use client';
/**
 * New Screening Page — NetraMitra
 * Route: /screening/new
 *
 * Implements the full screening workflow state machine:
 *   IDLE → IMAGE_SELECTED → QUALITY_CHECK → QUALITY_RESULT
 *   → ENHANCING → ANALYZING → navigate to /screening/[id]/result
 *
 * UNGRADABLE quality halts the pipeline — no AI analysis.
 *
 * Uses only the mock screeningService.
 * MATLAB integration is behind the service boundary — no changes here needed.
 */

import React, { useState, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ScanLine, AlertCircle, ArrowLeft, RotateCcw } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { DemoBadge } from '@/components/ui/StatusBadge';
import { ImageUpload } from '@/components/ui/ImageUpload';
import { PatientForm, isPatientFormValid } from '@/components/screening/PatientForm';
import { QualityIndicator } from '@/components/screening/QualityIndicator';
import { QualityResultPanel } from '@/components/screening/QualityResultPanel';
import { AnalysisProgress } from '@/components/screening/AnalysisProgress';
import { screeningService } from '@/services/screeningService';
import type { WorkflowState, PatientFormData } from '@/types/screening';
import { EMPTY_PATIENT_FORM } from '@/types/screening';

// ─── Breadcrumbs per state ────────────────────────────────────────────────────

function getBreadcrumbs(stateType: WorkflowState['type']) {
  const base = [
    { label: 'Overview', href: '/dashboard' },
    { label: 'New Screening', href: '/screening/new' },
  ];
  if (stateType === 'QUALITY_CHECK' || stateType === 'QUALITY_RESULT' || stateType === 'ENHANCING') {
    return [...base, { label: 'Quality Assessment' }];
  }
  if (stateType === 'ANALYZING') {
    return [...base, { label: 'AI Analysis' }];
  }
  return base;
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function NewScreeningPage() {
  const router = useRouter();

  const [state, setState] = useState<WorkflowState>({ type: 'IDLE' });
  const [patientData, setPatientData] = useState<PatientFormData>(EMPTY_PATIENT_FORM);
  const [showFormErrors, setShowFormErrors] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);

  // Revoke object URLs on unmount to avoid memory leaks
  useEffect(() => {
    return () => {
      if (state.type !== 'IDLE' && 'imageUrl' in state) {
        URL.revokeObjectURL(state.imageUrl);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Handlers ────────────────────────────────────────────────────────────────

  const handleFileSelect = useCallback((file: File, url: string) => {
    setState({ type: 'IMAGE_SELECTED', imageFile: file, imageUrl: url });
    setShowFormErrors(false);
  }, []);

  const handleRemoveImage = useCallback(() => {
    if (state.type !== 'IDLE' && 'imageUrl' in state) {
      URL.revokeObjectURL(state.imageUrl);
    }
    setState({ type: 'IDLE' });
  }, [state]);

  const handleStartScreening = useCallback(async () => {
    if (state.type !== 'IMAGE_SELECTED') return;

    // Validate form
    if (!isPatientFormValid(patientData)) {
      setShowFormErrors(true);
      return;
    }

    const { imageFile, imageUrl } = state;

    // → QUALITY_CHECK
    setState({ type: 'QUALITY_CHECK', imageFile, imageUrl, patientData });

    try {
      const qualityRes = await screeningService.assessQuality(imageFile, patientData);

      if (!qualityRes.success || !qualityRes.data) {
        setState({
          type: 'ERROR',
          message: qualityRes.error?.message ?? 'Quality assessment failed.',
          userMessage: qualityRes.error?.userMessage ?? 'Quality assessment could not be completed. Please try again.',
          recovery: 'RETRY',
        });
        return;
      }

      // → QUALITY_RESULT
      setState({ type: 'QUALITY_RESULT', imageFile, imageUrl, patientData, quality: qualityRes.data });
    } catch (err) {
      setState({
        type: 'ERROR',
        message: String(err),
        userMessage: 'An unexpected error occurred during quality assessment. Please try again.',
        recovery: 'RETRY',
      });
    }
  }, [state, patientData]);

  const handleContinueToAnalysis = useCallback(async () => {
    if (state.type !== 'QUALITY_RESULT') return;
    const { imageFile, imageUrl, patientData: pd, quality } = state;

    // Brief enhancement acknowledgment for BORDERLINE
    if (quality.overallStatus === 'BORDERLINE') {
      setState({ type: 'ENHANCING', imageFile, imageUrl, patientData: pd, quality });
      await new Promise((r) => setTimeout(r, 1000));
    }

    // → ANALYZING
    setState({ type: 'ANALYZING', imageFile, imageUrl, patientData: pd, quality });

    try {
      const resultRes = await screeningService.startScreening(imageFile, pd, quality);

      if (!resultRes.success || !resultRes.data) {
        setState({
          type: 'ERROR',
          message: resultRes.error?.message ?? 'Screening failed.',
          userMessage: resultRes.error?.userMessage ?? 'AI screening could not be completed. Please try again.',
          recovery: 'RETRY',
        });
        return;
      }

      // Navigate to result page
      router.push(`/screening/${resultRes.data.screeningId}/result`);
    } catch (err) {
      setState({
        type: 'ERROR',
        message: String(err),
        userMessage: 'An unexpected error occurred during AI screening. Please try again.',
        recovery: 'RETRY',
      });
    }
  }, [state, router]);

  const handleReset = useCallback(() => {
    if (state.type !== 'IDLE' && 'imageUrl' in state) {
      URL.revokeObjectURL(state.imageUrl);
    }
    setState({ type: 'IDLE' });
    setPatientData(EMPTY_PATIENT_FORM);
    setShowFormErrors(false);
  }, [state]);

  // ── Render ──────────────────────────────────────────────────────────────────

  const breadcrumbs = getBreadcrumbs(state.type);
  const showForm = state.type === 'IDLE' || state.type === 'IMAGE_SELECTED';
  const isProcessing =
    state.type === 'QUALITY_CHECK' ||
    state.type === 'ENHANCING' ||
    state.type === 'ANALYZING';

  return (
    <AppShell breadcrumbs={breadcrumbs} systemStatus="demo">
      <PageHeader
        title="New Screening"
        subtitle="Upload a retinal fundus image for quality assessment and AI-assisted screening."
        actions={
          !showForm ? (
            <Button
              variant="ghost"
              size="sm"
              leftIcon={<ArrowLeft size={16} />}
              onClick={handleReset}
              disabled={isProcessing}
            >
              Start Over
            </Button>
          ) : undefined
        }
      >
        <DemoBadge />
      </PageHeader>

      {/* ── ERROR STATE ──────────────────────────────────────────────────────── */}
      {state.type === 'ERROR' && (
        <Card className="flex flex-col items-center py-10 text-center gap-4 max-w-lg mx-auto">
          <div className="w-12 h-12 rounded-full bg-[#FEE2E2] flex items-center justify-center">
            <AlertCircle size={24} className="text-[#B91C1C]" aria-hidden />
          </div>
          <div>
            <h2 className="text-base font-bold text-[#102A43] mb-1">Something went wrong</h2>
            <p className="text-sm text-[#52606D] font-clinical leading-relaxed max-w-xs">
              {state.userMessage}
            </p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" size="md" leftIcon={<ArrowLeft size={16} />} onClick={handleReset}>
              Start Over
            </Button>
            {state.recovery === 'RETRY' && (
              <Button variant="primary" size="md" leftIcon={<RotateCcw size={16} />} onClick={handleReset}>
                Try Again
              </Button>
            )}
          </div>
        </Card>
      )}

      {/* ── QUALITY_CHECK — Animated quality check ────────────────────────── */}
      {state.type === 'QUALITY_CHECK' && (
        <Card className="max-w-2xl mx-auto py-8 px-8">
          <div className="text-center mb-8">
            <h2 className="text-xl font-bold text-[#102A43] mb-2">Checking image quality</h2>
            <p className="text-sm text-[#52606D] font-clinical">
              Assessing focus, illumination, and retinal field of view.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <QualityIndicator label="Focus" status="checking" />
            <QualityIndicator label="Illumination" status="checking" />
            <QualityIndicator label="Field of View" status="checking" />
          </div>
        </Card>
      )}

      {/* ── QUALITY_RESULT ──────────────────────────────────────────────────── */}
      {state.type === 'QUALITY_RESULT' && (
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6">
          <Card>
            <h2 className="text-base font-bold text-[#102A43] mb-5">Quality Assessment</h2>
            <QualityResultPanel
              quality={state.quality}
              imageUrl={state.imageUrl}
              onContinue={handleContinueToAnalysis}
              onUploadAnother={handleReset}
            />
          </Card>
          <div className="space-y-4">
            <Card padding="sm">
              <p className="text-xs font-semibold text-[#52606D] uppercase tracking-wide mb-2">Patient</p>
              <p className="text-sm font-semibold text-[#102A43]">{state.patientData.patientName || '—'}</p>
              <p className="text-xs text-[#7B8794]">{state.patientData.patientId} · {state.patientData.eye} eye</p>
            </Card>
          </div>
        </div>
      )}

      {/* ── ENHANCING — brief transition screen ─────────────────────────────── */}
      {state.type === 'ENHANCING' && (
        <Card className="max-w-2xl mx-auto py-10 px-8 text-center">
          <div className="w-12 h-12 rounded-full bg-[#FEF3C7] flex items-center justify-center mx-auto mb-4">
            <ScanLine size={22} className="text-[#B45309]" aria-hidden />
          </div>
          <h2 className="text-xl font-bold text-[#102A43] mb-2">Applying enhancement</h2>
          <p className="text-sm text-[#52606D] font-clinical">
            Optimising image quality before AI screening…
          </p>
        </Card>
      )}

      {/* ── ANALYZING — AI analysis progress ────────────────────────────────── */}
      {state.type === 'ANALYZING' && (
        <Card className="max-w-2xl mx-auto">
          <AnalysisProgress isRunning />
        </Card>
      )}

      {/* ── IDLE / IMAGE_SELECTED — form + upload ────────────────────────────── */}
      {showForm && (
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-6 items-start">
          {/* Left: patient info + upload */}
          <div className="space-y-5">
            <Card>
              <PatientForm
                values={patientData}
                onChange={setPatientData}
                showErrors={showFormErrors}
                disabled={isTransitioning}
              />
            </Card>

            <Card>
              <h2 className="text-sm font-semibold text-[#102A43] mb-4">Retinal Image</h2>
              <ImageUpload
                onFileSelect={handleFileSelect}
                onRemove={handleRemoveImage}
                selectedFile={state.type === 'IMAGE_SELECTED' ? state.imageFile : null}
                previewUrl={state.type === 'IMAGE_SELECTED' ? state.imageUrl : null}
                disabled={isTransitioning}
              />
            </Card>
          </div>

          {/* Right: instructions + start CTA */}
          <div className="space-y-4 lg:sticky lg:top-[80px]">
            <Card>
              <h3 className="text-sm font-semibold text-[#102A43] mb-3">Workflow</h3>
              <ol className="space-y-2.5 text-sm text-[#52606D] font-clinical">
                {[
                  'Enter patient information',
                  'Upload a retinal fundus image',
                  'Quality assessment runs automatically',
                  'Review quality result',
                  'AI screening analysis',
                  'View result and referral status',
                ].map((step, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span className="shrink-0 w-5 h-5 rounded-full bg-[#CCFBF1] text-[#0F766E] text-[10px] font-bold flex items-center justify-center mt-0.5" aria-hidden>
                      {i + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
            </Card>

            {/* Start CTA — enabled only when image is selected */}
            <Button
              variant="primary"
              size="lg"
              fullWidth
              leftIcon={<ScanLine size={18} />}
              onClick={handleStartScreening}
              disabled={state.type !== 'IMAGE_SELECTED' || isTransitioning}
              aria-label={
                state.type !== 'IMAGE_SELECTED'
                  ? 'Upload an image to start screening'
                  : 'Start quality assessment and AI screening'
              }
            >
              Start Screening
            </Button>

            {state.type !== 'IMAGE_SELECTED' && (
              <p className="text-xs text-center text-[#7B8794]">
                Upload a retinal image to enable screening
              </p>
            )}

            <div className="p-3 rounded-[8px] bg-[#E0F2FE] border border-[#7DD3FC]">
              <p className="text-xs text-[#0369A1] font-clinical leading-relaxed">
                <strong>AI-assisted screening</strong> — Results support, but do not replace,
                evaluation by a qualified healthcare professional.
              </p>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
