'use client';
/**
 * Review Queue Page — NetraMitra
 * Route: /review
 *
 * Prioritised list of screening cases awaiting human clinical review.
 * Clinicians can filter, search, and open individual cases.
 */

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { ClipboardList, Eye } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/Card';
import { KPICard } from '@/components/ui/KPICard';
import { Button } from '@/components/ui/Button';
import { DemoBadge, DRLevelBadge, ReferralBadge, QualityBadge } from '@/components/ui/StatusBadge';
import { Spinner } from '@/components/ui/LoadingState';
import { ReviewCaseStatusBadge, ReviewPriorityBadge } from '@/components/review/ReviewStatusBadge';
import { ReviewQueueFiltersBar } from '@/components/review/ReviewQueueFilters';
import { screeningService } from '@/services/screeningService';
import type { ReviewCase, ReviewQueueFilters, ReviewQueueSummary } from '@/types/review';

const BREADCRUMBS = [
  { label: 'Overview', href: '/dashboard' },
  { label: 'Review Queue' },
];

function relTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'Just now';
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return new Date(iso).toLocaleDateString();
}

export default function ReviewQueuePage() {
  const [cases, setCases] = useState<ReviewCase[]>([]);
  const [summary, setSummary] = useState<ReviewQueueSummary | null>(null);
  const [filters, setFilters] = useState<ReviewQueueFilters>({ status: 'ALL', referralFilter: 'ALL', priority: 'ALL', query: '' });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(async () => {
      if (cancelled) return;
      setIsLoading(true);
      try {
        const [queueRes, summaryRes] = await Promise.all([
          screeningService.getReviewQueue(filters),
          screeningService.getReviewQueueSummary(),
        ]);
        if (cancelled) return;
        if (queueRes.success && queueRes.data) setCases(queueRes.data);
        if (summaryRes.success && summaryRes.data) setSummary(summaryRes.data);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [filters]);

  const handleFiltersChange = (f: ReviewQueueFilters) => setFilters(f);

  return (
    <AppShell breadcrumbs={BREADCRUMBS} systemStatus="demo">
      <PageHeader
        title="Review Queue"
        subtitle="Review AI-assisted retinal screening results and record the clinical decision."
        actions={<DemoBadge />}
      />

      {/* Demo notice */}
      <div className="mb-4 flex items-center gap-2 px-4 py-2.5 rounded-[8px] bg-[#FEF3C7] border border-[#FCD34D] text-[#B45309] text-xs font-clinical">
        <ClipboardList size={13} aria-hidden />
        <span>
          <strong>Demonstration cases</strong> — not real patients. All data is synthetic.
        </span>
      </div>

      {/* KPI Summary */}
      {summary && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <KPICard
            label="Pending Review"
            value={summary.pendingReview}
            isAlert={summary.pendingReview > 0}
          />
          <KPICard
            label="High Priority"
            value={summary.highPriority}
            isAlert={summary.highPriority > 0}
          />
          <KPICard
            label="Reviewed Today"
            value={summary.reviewedToday}
          />
          <KPICard
            label="Referable Cases"
            value={summary.referableCases}
          />
        </div>
      )}

      {/* Filter bar */}
      <Card className="mb-4">
        <ReviewQueueFiltersBar filters={filters} onChange={handleFiltersChange} />
      </Card>

      {/* Queue table */}
      <Card padding="none">
        <div className="px-5 py-4 border-b border-[#D9E2EC] flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[#102A43]">
            Cases {!isLoading && `(${cases.length})`}
          </h2>
          {isLoading && <Spinner size={16} label="Loading cases…" />}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm" aria-label="Review queue cases">
            <thead>
              <tr className="border-b border-[#D9E2EC] bg-[#F7FAFC]">
                {[
                  'Screening ID', 'Patient', 'Eye', 'Time',
                  'DR Grade', 'Confidence', 'Referral',
                  'Quality', 'Priority', 'Review Status', 'Action',
                ].map((h) => (
                  <th
                    key={h}
                    scope="col"
                    className="px-4 py-3 text-left text-xs font-semibold text-[#52606D] whitespace-nowrap"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {!isLoading && cases.length === 0 && (
                <tr>
                  <td colSpan={11} className="px-4 py-12 text-center text-sm text-[#7B8794]">
                    No cases match the current filters.
                  </td>
                </tr>
              )}
              {cases.map((c) => (
                <tr
                  key={c.screeningId}
                  className="border-b border-[#EEF4F9] hover:bg-[#F7FAFC] transition-colors"
                >
                  <td className="px-4 py-3 font-mono text-xs text-[#0F766E] whitespace-nowrap">
                    {c.screeningId}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-[#102A43] text-xs">{c.patientName ?? '—'}</p>
                    <p className="text-[11px] text-[#7B8794]">{c.patientId}</p>
                  </td>
                  <td className="px-4 py-3 text-xs text-[#52606D] whitespace-nowrap">
                    {c.eye === 'RIGHT' ? 'Right' : 'Left'}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#7B8794] whitespace-nowrap">
                    {relTime(c.screeningTimestamp)}
                  </td>
                  <td className="px-4 py-3">
                    {c.predictedLevel !== null ? (
                      <DRLevelBadge level={c.predictedLevel} showClass={false} size="sm" />
                    ) : (
                      <span className="text-xs text-[#7B8794]">Ungradable</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#52606D] tabular-nums whitespace-nowrap">
                    {c.confidence !== null ? `${(c.confidence * 100).toFixed(1)}%` : '—'}
                  </td>
                  <td className="px-4 py-3">
                    {c.referralStatus ? (
                      <ReferralBadge status={c.referralStatus} size="sm" />
                    ) : (
                      <span className="text-xs text-[#7B8794]">N/A</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <QualityBadge status={c.qualityStatus} size="sm" />
                  </td>
                  <td className="px-4 py-3">
                    <ReviewPriorityBadge priority={c.priority} />
                  </td>
                  <td className="px-4 py-3">
                    <ReviewCaseStatusBadge status={c.reviewStatus} />
                  </td>
                  <td className="px-4 py-3">
                    <Link href={`/review/${c.screeningId}`} tabIndex={-1}>
                      <Button
                        variant={c.reviewStatus === 'PENDING' ? 'primary' : 'outline'}
                        size="sm"
                        leftIcon={<Eye size={13} />}
                        aria-label={`${c.reviewStatus === 'COMPLETED' ? 'View review' : 'Review case'}: ${c.screeningId}`}
                      >
                        {c.reviewStatus === 'COMPLETED' ? 'View' : 'Review'}
                      </Button>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </AppShell>
  );
}
