'use client';
/**
 * Screening Result Page — NetraMitra
 * Route: /screening/[id]/result
 *
 * The most important screen in the application.
 * Shows AI Screening Result + Model Attention + referral + human review CTA.
 *
 * Three-layer model is strictly maintained:
 *   Layer 1: AI Prediction
 *   Layer 2: Referral Recommendation
 *   Layer 3: Human Clinical Decision (pending)
 *
 * Uses screeningService.getScreeningResult() — service-agnostic.
 */

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ScanLine,
  ClipboardList,
  AlertCircle,
  ArrowLeft,
  CheckCircle,
  Info,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { DemoBadge, DRLevelBadge, ReferralBadge } from '@/components/ui/StatusBadge';
import { PageLoading } from '@/components/ui/LoadingState';
import { GradCAMViewer } from '@/components/screening/GradCAMViewer';
import { ResultSummaryCard } from '@/components/screening/ResultSummaryCard';
import { AIExplanationCard } from '@/components/screening/AIExplanationCard';
import { screeningService } from '@/services/screeningService';
import type { ScreeningResult } from '@/types/screening';

// ─── Hero Grade Display ────────────────────────────────────────────────────────

interface GradeHeroProps {
  result: ScreeningResult;
}

const GradeHero: React.FC<GradeHeroProps> = ({ result }) => {
  const isReferable = result.referralStatus === 'REFERABLE';
  const isHighGrade = result.predictedLevel >= 3;

  return (
    <div
      className={[
        'rounded-[12px] border p-6',
        isReferable
          ? isHighGrade
            ? 'bg-[#FEE2E2] border-[#FECACA]'
            : 'bg-[#FEF3C7] border-[#FCD34D]'
          : 'bg-[#DCFCE7] border-[#86EFAC]',
      ].filter(Boolean).join(' ')}
      role="region"
      aria-label={`AI screening result: ${result.predictedClass}, ${result.referralStatus}`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div
            className={[
              'w-14 h-14 rounded-full flex items-center justify-center shrink-0',
              isReferable ? (isHighGrade ? 'bg-[#B91C1C]' : 'bg-[#B45309]') : 'bg-[#15803D]',
            ].filter(Boolean).join(' ')}
            aria-hidden
          >
            {isReferable ? (
              <AlertCircle size={26} className="text-white" />
            ) : (
              <CheckCircle size={26} className="text-white" />
            )}
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-current opacity-70 mb-1">
              AI Screening Result
            </p>
            <p className={[
              'text-2xl font-bold leading-tight',
              isReferable ? (isHighGrade ? 'text-[#B91C1C]' : 'text-[#B45309]') : 'text-[#15803D]',
            ].filter(Boolean).join(' ')}>
              Level {result.predictedLevel} — {result.predictedClass}
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:items-end gap-2">
          <ReferralBadge status={result.referralStatus} size="lg" />
          <DRLevelBadge level={result.predictedLevel} showClass={false} size="sm" />
        </div>
      </div>

      {/* Referral message */}
      <p className={[
        'mt-4 text-sm font-clinical leading-relaxed',
        isReferable ? (isHighGrade ? 'text-[#7F1D1D]' : 'text-[#92400E]') : 'text-[#14532D]',
      ].filter(Boolean).join(' ')}>
        {isReferable
          ? 'Clinical review recommended. This screening result indicates referral criteria are met. A qualified clinician should review this case.'
          : 'No immediate referral indicated based on automated screening. Routine follow-up is recommended as clinically appropriate.'}
      </p>
    </div>
  );
};

// ─── Result Page ──────────────────────────────────────────────────────────────

export default function ScreeningResultPage() {
  const params = useParams<{ id: string }>();
  const screeningId = params.id;

  const [result, setResult] = useState<ScreeningResult | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setIsLoading(true);
      try {
        const res = await screeningService.getScreeningResult(screeningId);
        if (cancelled) return;
        if (res.success && res.data) {
          setResult(res.data);
        } else {
          setError(res.error?.userMessage ?? 'Could not load screening result.');
        }
      } catch {
        if (!cancelled) setError('An unexpected error occurred loading this result.');
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    load();
    return () => { cancelled = true; };
  }, [screeningId]);

  const breadcrumbs = [
    { label: 'Overview', href: '/dashboard' },
    { label: 'New Screening', href: '/screening/new' },
    { label: 'Screening Result' },
  ];

  // ── Loading ─────────────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <AppShell breadcrumbs={breadcrumbs} systemStatus="demo">
        <PageLoading message="Loading screening result…" />
      </AppShell>
    );
  }

  // ── Error ───────────────────────────────────────────────────────────────────
  if (error || !result) {
    return (
      <AppShell breadcrumbs={breadcrumbs} systemStatus="demo">
        <Card className="flex flex-col items-center py-12 text-center gap-4 max-w-lg mx-auto">
          <div className="w-12 h-12 rounded-full bg-[#FEE2E2] flex items-center justify-center">
            <AlertCircle size={24} className="text-[#B91C1C]" />
          </div>
          <div>
            <h2 className="text-base font-bold text-[#102A43] mb-1">Result not available</h2>
            <p className="text-sm text-[#52606D] font-clinical">
              {error ?? 'This screening result could not be found. It may have expired or the ID is invalid.'}
            </p>
          </div>
          <Link href="/screening/new" tabIndex={-1}>
            <Button variant="primary" size="md" leftIcon={<ScanLine size={16} />}>
              Start New Screening
            </Button>
          </Link>
        </Card>
      </AppShell>
    );
  }

  const isReferable = result.referralStatus === 'REFERABLE';

  return (
    <AppShell breadcrumbs={breadcrumbs} systemStatus="demo">
      <PageHeader
        title="AI Screening Result"
        subtitle={`Screening ID: ${result.screeningId}`}
        actions={
          <div className="flex items-center gap-3">
            <DemoBadge />
            <Link href="/screening/new" tabIndex={-1}>
              <Button variant="outline" size="sm" leftIcon={<ArrowLeft size={15} />}>
                New Screening
              </Button>
            </Link>
          </div>
        }
      />

      {/* ── Grade hero banner ─────────────────────────────────────────────── */}
      <div className="mb-6">
        <GradeHero result={result} />
      </div>

      {/* ── Main content grid ─────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_360px] gap-6 items-start">

        {/* Left Column */}
        <div className="space-y-6">
          <Card padding="md">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-[#102A43]">Model Attention</h2>
              <span className="text-xs text-[#7B8794] font-clinical">Grad-CAM · Classification explainability</span>
            </div>
            <GradCAMViewer
              originalUrl={result.originalImageUrl ?? '/placeholder-fundus.jpg'}
              enhancedUrl={result.enhancedImageUrl}
              gradCAMUrl={result.gradCAMUrl}
              wasEnhanced={result.wasEnhanced ?? false}
            />
          </Card>

          {/* AI Explanation Card */}
          <AIExplanationCard result={result} />
        </div>

        {/* Right: Summary + CTAs */}
        <div className="space-y-4">
          <ResultSummaryCard result={result} isDemo />

          {/* ── Human-in-the-loop CTAs ──────────────────────────────────────── */}
          <Card padding="md">
            <h3 className="text-sm font-semibold text-[#102A43] mb-3">Clinical Review</h3>

            {isReferable ? (
              <div className="space-y-2">
                {/* Review Case — primary action for referable */}
                <Link href={`/review/${result.screeningId}`} tabIndex={-1}>
                  <Button
                    variant="primary"
                    size="lg"
                    fullWidth
                    leftIcon={<ClipboardList size={18} />}
                    aria-label="Review this referable case"
                  >
                    Review Case
                  </Button>
                </Link>
                <Link href="/screening/new" tabIndex={-1}>
                  <Button variant="ghost" size="md" fullWidth leftIcon={<ScanLine size={16} />}>
                    Start New Screening
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-2">
                {/* Non-referable — review still available but lower prominence */}
                <Link href="/screening/new" tabIndex={-1}>
                  <Button variant="primary" size="lg" fullWidth leftIcon={<ScanLine size={18} />}>
                    Start New Screening
                  </Button>
                </Link>
                <Link href={`/review/${result.screeningId}`} tabIndex={-1}>
                  <Button variant="outline" size="md" fullWidth leftIcon={<ClipboardList size={16} />}>
                    Review Case
                  </Button>
                </Link>
              </div>
            )}
          </Card>

          {/* DR Grade legend */}
          <Card padding="sm" variant="flat">
            <div className="flex items-center gap-1.5 mb-2">
              <Info size={13} className="text-[#7B8794]" aria-hidden />
              <p className="text-xs font-semibold text-[#52606D]">DR Grade Reference</p>
            </div>
            <div className="space-y-1">
              {([
                [0, 'No DR', 'Non-referable'],
                [1, 'Mild DR', 'Non-referable'],
                [2, 'Moderate DR', 'Referable'],
                [3, 'Severe DR', 'Referable'],
                [4, 'Proliferative DR', 'Referable'],
              ] as const).map(([level, cls, ref]) => (
                <div key={level} className="flex items-center justify-between text-xs">
                  <span className={[
                    'font-medium',
                    result.predictedLevel === level ? 'text-[#102A43] font-bold' : 'text-[#7B8794]',
                  ].filter(Boolean).join(' ')}>
                    Level {level} — {cls}
                    {result.predictedLevel === level && ' ◀'}
                  </span>
                  <span className={ref === 'Referable' ? 'text-[#B91C1C]' : 'text-[#15803D]'}>
                    {ref}
                  </span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {/* ── Clinical disclaimer footer ─────────────────────────────────────── */}
      <div className="mt-6 p-4 rounded-[12px] bg-[#E0F2FE] border border-[#7DD3FC] flex items-start gap-3">
        <Info size={16} className="text-[#0369A1] shrink-0 mt-0.5" aria-hidden />
        <p className="text-xs text-[#0369A1] font-clinical leading-relaxed">
          <strong>AI-assisted screening result.</strong> This output is generated by an automated
          image analysis model and is intended to support, not replace, evaluation by a qualified
          healthcare professional. All referable results should be reviewed by a clinician before
          any patient management decisions are made.
        </p>
      </div>
    </AppShell>
  );
}
