'use client';
/**
 * Analytics Dashboard — NetraMitra
 * Route: /analytics
 */
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { BarChart2, Calendar, ClipboardList, ShieldAlert, ArrowRight, Eye } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/Card';
import { KPICard } from '@/components/ui/KPICard';
import { Button } from '@/components/ui/Button';
import { DemoBadge, DRLevelBadge, ReferralBadge, ReviewBadge } from '@/components/ui/StatusBadge';
import { ReviewCaseStatusBadge } from '@/components/review/ReviewStatusBadge';
import { PageLoading } from '@/components/ui/LoadingState';
import { screeningService } from '@/services/screeningService';
import type { AnalyticsSummary, ValidationMetrics } from '@/types/analytics';
import { DR_CLASS_MAP } from '@/types/screening';

type TimeRange = 'today' | '7days' | '30days' | 'all';

// Simple CSS Bar helper
const HorizontalBar = ({ label, value, max, colorClass, secondaryLabel }: { label: React.ReactNode, value: number, max: number, colorClass: string, secondaryLabel?: string }) => {
  const width = max > 0 ? `${(value / max) * 100}%` : '0%';
  return (
    <div className="mb-3">
      <div className="flex justify-between text-xs font-semibold mb-1 text-[#102A43]">
        <span>{label}</span>
        <span>{secondaryLabel ?? value}</span>
      </div>
      <div className="h-3 w-full bg-[#EEF4F9] rounded-full overflow-hidden">
        <div className={`h-full ${colorClass} rounded-full transition-all duration-500`} style={{ width }} />
      </div>
    </div>
  );
};

export default function AnalyticsPage() {
  const [timeRange, setTimeRange] = useState<TimeRange>('all');
  const [data, setData] = useState<AnalyticsSummary | null>(null);
  const [validation, setValidation] = useState<ValidationMetrics | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setIsLoading(true);
      const [analyticsRes, validationRes] = await Promise.all([
        screeningService.getAnalytics(timeRange),
        screeningService.getValidationMetrics(),
      ]);
      if (cancelled) return;
      if (analyticsRes.success) setData(analyticsRes.data!);
      if (validationRes.success) setValidation(validationRes.data!);
      setIsLoading(false);
    };
    load();
    return () => { cancelled = true; };
  }, [timeRange]);

  const breadcrumbs = [
    { label: 'Overview', href: '/dashboard' },
    { label: 'Analytics' },
  ];

  if (isLoading && !data) {
    return (
      <AppShell breadcrumbs={breadcrumbs} systemStatus="demo">
        <PageLoading message="Loading analytics dashboard…" />
      </AppShell>
    );
  }

  if (!data) return null;

  // Helpers
  const maxDR = Math.max(...Object.values(data.drDistribution), 1);
  const totalReferral = data.referralDistribution.referable + data.referralDistribution.nonReferable + data.referralDistribution.ungradable;
  const totalQuality = data.qualityGate.totalReceived || 1;
  const maxConf = Math.max(...Object.values(data.confidenceDistribution), 1);

  return (
    <AppShell breadcrumbs={breadcrumbs} systemStatus="demo">
      <PageHeader
        title="Analytics"
        subtitle="Monitor screening activity, image quality, referral patterns, and clinical review workflow."
        actions={
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value as TimeRange)}
            className="h-9 px-3 text-sm font-medium rounded-[8px] border border-[#D9E2EC] bg-white text-[#102A43] focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
            aria-label="Select time range"
          >
            <option value="today">Today</option>
            <option value="7days">Last 7 Days</option>
            <option value="30days">Last 30 Days</option>
            <option value="all">All Time</option>
          </select>
        }
      />

      {/* Demo Notice */}
      <div className="mb-6 flex items-center gap-2 px-4 py-2.5 rounded-[8px] bg-[#FEF3C7] border border-[#FCD34D] text-[#B45309] text-xs font-clinical">
        <BarChart2 size={14} aria-hidden />
        <span>
          <strong>Demo Data</strong> — Demonstration metrics — not clinical validation.
        </span>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        <KPICard label="Total Screenings" value={data.totalScreenings} />
        <KPICard label="Referable Cases" value={data.referableCases} />
        <KPICard label="Pending Reviews" value={data.pendingReviews} isAlert={data.pendingReviews > 0} />
        <KPICard label="Ungradable Images" value={data.ungradableImages} isAlert={data.ungradableImages > 0} />
        <KPICard label="Clinical Reviews" value={data.clinicalReviewsCompleted} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        
        {/* DR Grade Distribution */}
        <Card padding="lg">
          <h2 className="text-sm font-bold text-[#102A43] mb-1">DR Grade Distribution</h2>
          <p className="text-xs text-[#52606D] font-clinical mb-4">Distribution of demonstration screening predictions.</p>
          <div className="space-y-1">
            {[0, 1, 2, 3, 4].map((level) => {
              const count = data.drDistribution[level];
              const isReferable = level >= 2;
              return (
                <HorizontalBar
                  key={level}
                  label={
                    <span className="flex items-center gap-2">
                      Level {level} {isReferable && <span className="text-[9px] uppercase tracking-wider text-[#B45309] font-bold">Referable</span>}
                    </span>
                  }
                  value={count}
                  max={maxDR}
                  colorClass={isReferable ? 'bg-[#B45309]' : 'bg-[#0F766E]'}
                />
              );
            })}
          </div>
        </Card>

        {/* Quality Gate Performance */}
        <Card padding="lg">
          <h2 className="text-sm font-bold text-[#102A43] mb-1">Quality Gate Performance</h2>
          <p className="text-xs text-[#52606D] font-clinical mb-4">
            Borderline images are enhanced. Ungradable images are stopped before AI grading.
          </p>
          
          <div className="relative mb-4">
            <div className="flex text-xs font-semibold text-[#102A43] justify-between mb-1">
              <span>Images Received</span>
              <span>{data.qualityGate.totalReceived}</span>
            </div>
          </div>

          <div className="space-y-1 ml-4 border-l-2 border-[#D9E2EC] pl-4">
            <HorizontalBar label="Good" value={data.qualityGate.good} max={totalQuality} colorClass="bg-[#15803D]" />
            <HorizontalBar label="Borderline (Enhanced)" value={data.qualityGate.borderline} max={totalQuality} colorClass="bg-[#B45309]" />
            <HorizontalBar label="Ungradable (Stopped)" value={data.qualityGate.ungradable} max={totalQuality} colorClass="bg-[#B91C1C]" />
          </div>
        </Card>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        
        {/* Referral Recommendation */}
        <Card padding="lg">
          <h2 className="text-sm font-bold text-[#102A43] mb-1">Referral Recommendation</h2>
          <p className="text-xs text-[#52606D] font-clinical mb-4 leading-relaxed">
            Referral recommendation is derived from the AI-predicted DR level in this demonstration workflow.
          </p>
          <HorizontalBar label="Referable" value={data.referralDistribution.referable} max={totalReferral} colorClass="bg-[#B45309]" />
          <HorizontalBar label="Non-Referable" value={data.referralDistribution.nonReferable} max={totalReferral} colorClass="bg-[#15803D]" />
          <HorizontalBar label="Ungradable" value={data.referralDistribution.ungradable} max={totalReferral} colorClass="bg-[#7B8794]" />
        </Card>

        {/* Clinical Review Activity */}
        <Card padding="lg">
          <div className="flex justify-between items-start mb-1">
            <h2 className="text-sm font-bold text-[#102A43]">Clinical Review Activity</h2>
            <Link href="/review" className="text-xs font-bold text-[#0F766E] hover:underline flex items-center gap-1">
              Queue <ArrowRight size={12} />
            </Link>
          </div>
          <p className="text-xs text-[#52606D] font-clinical mb-4">Demo review completion rate: <strong className="text-[#102A43]">{(data.reviewActivity.completionRate * 100).toFixed(1)}%</strong></p>
          
          <div className="grid grid-cols-3 gap-2 text-center mt-6">
            <div className="p-3 bg-[#F7FAFC] rounded-[8px] border border-[#D9E2EC]">
              <p className="text-lg font-bold text-[#B45309]">{data.reviewActivity.pending}</p>
              <p className="text-[10px] font-bold text-[#7B8794] uppercase tracking-wider mt-1">Pending</p>
            </div>
            <div className="p-3 bg-[#F7FAFC] rounded-[8px] border border-[#D9E2EC]">
              <p className="text-lg font-bold text-[#0369A1]">{data.reviewActivity.inReview}</p>
              <p className="text-[10px] font-bold text-[#7B8794] uppercase tracking-wider mt-1">In Review</p>
            </div>
            <div className="p-3 bg-[#F7FAFC] rounded-[8px] border border-[#D9E2EC]">
              <p className="text-lg font-bold text-[#15803D]">{data.reviewActivity.completed}</p>
              <p className="text-[10px] font-bold text-[#7B8794] uppercase tracking-wider mt-1">Completed</p>
            </div>
          </div>
        </Card>

        {/* AI vs Clinical Agreement */}
        <Card padding="lg">
          <h2 className="text-sm font-bold text-[#102A43] mb-1">AI / Clinical Review Comparison</h2>
          <p className="text-xs text-[#52606D] font-clinical mb-4">Based on {data.agreement.totalCompleted} completed demonstration reviews.</p>
          
          {data.agreement.totalCompleted === 0 ? (
            <div className="flex items-center justify-center h-24 bg-[#F7FAFC] rounded-[8px] border border-dashed border-[#D9E2EC] text-xs text-[#7B8794]">
              Not enough completed reviews for a meaningful comparison.
            </div>
          ) : (
            <div className="space-y-2 mt-2">
              <HorizontalBar label="Clinician agreed with AI" value={data.agreement.agreed} max={data.agreement.totalCompleted} colorClass="bg-[#15803D]" />
              <HorizontalBar label="Clinician overrode AI" value={data.agreement.overridden} max={data.agreement.totalCompleted} colorClass="bg-[#B45309]" />
              <HorizontalBar label="Unable to Grade" value={data.agreement.unableToGrade} max={data.agreement.totalCompleted} colorClass="bg-[#7B8794]" />
            </div>
          )}
        </Card>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        
        {/* Validation Metrics Notice */}
        {validation && (
          <Card padding="lg" className="border-[#0F766E] border-2 bg-[#F0FDF4] shadow-none">
            <div className="flex items-start gap-3 mb-3">
              <ShieldAlert className="text-[#0F766E] shrink-0" size={20} />
              <div>
                <h2 className="text-sm font-bold text-[#102A43]">Model Validation Status</h2>
                <p className="text-xs text-[#52606D] font-clinical mt-1 leading-relaxed">
                  Current analytics describe the demonstration workflow and available model outputs. They do not establish clinical performance.
                </p>
                <p className="text-xs text-[#52606D] font-clinical mt-2 italic border-l-2 border-[#86EFAC] pl-2">
                  Prototype evaluation on the current development dataset/subset ({validation.dataset}). Results are not clinical validation and should not be interpreted as deployment performance.
                </p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-4 border-t border-[#86EFAC] pt-4">
              <div>
                <p className="text-[10px] font-bold text-[#0F766E] uppercase tracking-wider">Overall Accuracy</p>
                <p className="text-xl font-bold text-[#102A43]">{(validation.accuracy * 100).toFixed(1)}%</p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-[#0F766E] uppercase tracking-wider">Referable Sensitivity</p>
                <p className="text-xl font-bold text-[#102A43]">{(validation.sensitivity * 100).toFixed(2)}%</p>
                <p className="text-[10px] text-[#B91C1C] font-semibold mt-1">Target &gt;{(validation.targetSensitivity * 100).toFixed(0)}% (Not yet achieved)</p>
              </div>
              <div>
                <p className="text-[10px] font-bold text-[#0F766E] uppercase tracking-wider">Referable Specificity</p>
                <p className="text-xl font-bold text-[#102A43]">{(validation.specificity * 100).toFixed(2)}%</p>
                <p className="text-[10px] text-[#15803D] font-semibold mt-1">Target &gt;{(validation.targetSpecificity * 100).toFixed(0)}% (Exceeds target)</p>
              </div>
            </div>
          </Card>
        )}

        <div className="flex flex-col gap-6">
          {/* Confidence Distribution */}
          <Card padding="lg">
            <h2 className="text-sm font-bold text-[#102A43] mb-1">Model Confidence</h2>
            <p className="text-xs text-[#52606D] font-clinical mb-4">Distribution of demonstration model outputs.</p>
            <div className="space-y-1">
              <HorizontalBar label="90–100%" value={data.confidenceDistribution['90-100%']} max={maxConf} colorClass="bg-[#0F766E]" />
              <HorizontalBar label="80–89%" value={data.confidenceDistribution['80-89%']} max={maxConf} colorClass="bg-[#0EA5E9]" />
              <HorizontalBar label="70–79%" value={data.confidenceDistribution['70-79%']} max={maxConf} colorClass="bg-[#7B8794]" />
              <HorizontalBar label="<70%" value={data.confidenceDistribution['<70%']} max={maxConf} colorClass="bg-[#B91C1C]" />
            </div>
          </Card>

          {/* Operational Throughput */}
          <Card padding="lg">
            <h2 className="text-sm font-bold text-[#102A43] mb-1">Screening Workflow</h2>
            <p className="text-xs text-[#52606D] font-clinical mb-4">Demo workflow volume.</p>
            <div className="flex text-xs font-semibold text-[#102A43] mb-2 px-3 py-2 bg-[#F7FAFC] rounded justify-between">
              <span>Images Received</span>
              <span>{data.qualityGate.totalReceived}</span>
            </div>
            <div className="flex text-xs font-semibold text-[#102A43] mb-2 px-3 py-2 bg-[#F7FAFC] rounded justify-between ml-2">
              <span>Quality Passed</span>
              <span>{data.qualityGate.good + data.qualityGate.borderline}</span>
            </div>
            <div className="flex text-xs font-semibold text-[#102A43] mb-2 px-3 py-2 bg-[#F7FAFC] rounded justify-between ml-4 border-l-2 border-[#0F766E]">
              <span>AI Screened</span>
              <span>{data.qualityGate.good + data.qualityGate.borderline}</span>
            </div>
            <div className="flex text-xs font-semibold text-[#102A43] px-3 py-2 bg-[#EEF4F9] rounded justify-between ml-6">
              <span>Completed Clinical Review</span>
              <span>{data.reviewActivity.completed}</span>
            </div>
          </Card>
        </div>
      </div>

      {/* Overrides Table */}
      {data.overrides.length > 0 && (
        <Card padding="lg" className="mb-6">
          <h2 className="text-sm font-bold text-[#102A43] mb-1">Clinical Overrides</h2>
          <p className="text-xs text-[#52606D] font-clinical mb-4">AI / clinician grade differences.</p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#D9E2EC] text-left text-xs text-[#52606D]">
                  <th className="py-2">Screening ID</th>
                  <th className="py-2">AI Prediction</th>
                  <th className="py-2">Clinician Grade</th>
                  <th className="py-2 text-right">Difference</th>
                </tr>
              </thead>
              <tbody>
                {data.overrides.map((o) => (
                  <tr key={o.screeningId} className="border-b border-[#EEF4F9]">
                    <td className="py-2 font-mono text-xs">{o.screeningId}</td>
                    <td className="py-2"><DRLevelBadge level={o.aiGrade as 0 | 1 | 2 | 3 | 4} size="sm" showClass={false} /></td>
                    <td className="py-2"><DRLevelBadge level={o.clinicianGrade as 0 | 1 | 2 | 3 | 4} size="sm" showClass={false} /></td>
                    <td className="py-2 text-right font-bold text-[#B45309]">{o.diff} Level{o.diff > 1 ? 's' : ''}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Recent Activity Table */}
      <Card padding="none">
        <div className="px-5 py-4 border-b border-[#D9E2EC]">
          <h2 className="text-sm font-bold text-[#102A43]">Recent Screening Activity</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#D9E2EC] bg-[#F7FAFC] text-left text-xs font-semibold text-[#52606D]">
                <th className="px-4 py-3">Screening ID</th>
                <th className="px-4 py-3">Patient</th>
                <th className="px-4 py-3">DR Grade</th>
                <th className="px-4 py-3">Referral</th>
                <th className="px-4 py-3">Review Status</th>
                <th className="px-4 py-3">Time</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {data.recentActivity.map((r) => (
                <tr key={r.screeningId} className="border-b border-[#EEF4F9] hover:bg-[#F7FAFC]">
                  <td className="px-4 py-3 font-mono text-xs text-[#0F766E]">{r.screeningId}</td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-[#102A43] text-xs">{r.patientName}</p>
                    <p className="text-[11px] text-[#7B8794]">{r.eye} eye</p>
                  </td>
                  <td className="px-4 py-3">
                    {r.qualityStatus === 'UNGRADABLE' ? <span className="text-xs text-[#B91C1C]">Ungradable</span> : r.predictedLevel !== null ? <DRLevelBadge level={r.predictedLevel} size="sm" showClass={false} /> : '—'}
                  </td>
                  <td className="px-4 py-3">
                    {r.referralStatus ? <ReferralBadge status={r.referralStatus} size="sm" /> : '—'}
                  </td>
                  <td className="px-4 py-3">
                    <ReviewCaseStatusBadge status={r.reviewStatus} size="sm" />
                  </td>
                  <td className="px-4 py-3 text-xs text-[#7B8794]">{new Date(r.screeningTimestamp).toLocaleTimeString()}</td>
                  <td className="px-4 py-3">
                    <Link href={`/screening/${r.screeningId}/result`} tabIndex={-1}>
                      <Button variant="outline" size="sm" leftIcon={<Eye size={13} />}>View</Button>
                    </Link>
                  </td>
                </tr>
              ))}
              {data.recentActivity.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-xs text-[#7B8794]">No recent activity in selected range.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </AppShell>
  );
}
