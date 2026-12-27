/**
 * Dashboard Page — NetraMitra
 *
 * Minimal dashboard placeholder establishing the visual system.
 * Uses only enough content to verify the shell + design system work.
 *
 * ⚠ All data displayed is DEMO DATA — clearly labelled.
 */

import React from 'react';
import Link from 'next/link';
import {
  ScanLine,
  AlertCircle,
  Clock,
  ImageOff,
  ArrowRight,
  CalendarDays,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/layout/PageHeader';
import { KPICard } from '@/components/ui/KPICard';
import { Card, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { DemoBadge, ReferralBadge, QualityBadge, ReviewBadge, DRLevelBadge } from '@/components/ui/StatusBadge';
import { DataTable } from '@/components/ui/DataTable';
import type { Column } from '@/components/ui/DataTable';
import { DEMO_SCREENING_RECORDS, DEMO_KPI } from '@/mock/demoData';
import type { ScreeningRecord } from '@/types/screening';

// ─── Table columns for recent screenings ────────────────────────────────────

const COLUMNS: Column<ScreeningRecord>[] = [
  {
    key: 'screeningId',
    header: 'Screening ID',
    render: (row) => (
      <span className="font-mono text-[13px] text-[#12304A] font-semibold">
        {row.screeningId}
      </span>
    ),
  },
  {
    key: 'patientId',
    header: 'Patient',
    render: (row) => (
      <div>
        <Link 
          href={`/patients/${row.patientId}`} 
          className="text-sm font-medium text-[#0F766E] hover:underline"
          aria-label={`View patient history for ${row.patientId}`}
        >
          {row.patientName ?? row.patientId}
        </Link>
        <p className="text-xs text-[#7B8794]">{row.patientId} · {row.eye} eye</p>
      </div>
    ),
  },
  {
    key: 'timestamp',
    header: 'Time',
    render: (row) => {
      const date = new Date(row.timestamp);
      const now = new Date();
      const diffMin = Math.floor((now.getTime() - date.getTime()) / 60000);
      const label =
        diffMin < 60
          ? `${diffMin}m ago`
          : diffMin < 1440
          ? `${Math.floor(diffMin / 60)}h ago`
          : date.toLocaleDateString();
      return (
        <span className="text-xs text-[#52606D]">{label}</span>
      );
    },
  },
  {
    key: 'predictedLevel',
    header: 'DR Grade',
    render: (row) => (
      <DRLevelBadge level={row.predictedLevel} showClass={false} size="sm" />
    ),
  },
  {
    key: 'confidence',
    header: 'Confidence',
    render: (row) => (
      <span className="text-sm tabular-nums text-[#102A43]">
        {(row.confidence * 100).toFixed(1)}%
      </span>
    ),
  },
  {
    key: 'referralStatus',
    header: 'Referral',
    render: (row) => <ReferralBadge status={row.referralStatus} size="sm" />,
  },
  {
    key: 'qualityStatus',
    header: 'Quality',
    render: (row) => <QualityBadge status={row.qualityStatus} size="sm" />,
  },
  {
    key: 'reviewStatus',
    header: 'Review',
    render: (row) => <ReviewBadge status={row.reviewStatus} size="sm" />,
  },
];

// ─── Dashboard Page ──────────────────────────────────────────────────────────

export default function DashboardPage() {
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  const breadcrumbs = [{ label: 'Overview' }];

  return (
    <AppShell breadcrumbs={breadcrumbs} systemStatus="demo">
      {/* ── Page header ──────────────────────────────────────────────────── */}
      <PageHeader
        title={greeting}
        subtitle="Retinal screening overview"
        actions={
          <Link href="/screening/new" tabIndex={-1}>
            <Button
              variant="primary"
              size="lg"
              leftIcon={<ScanLine size={18} />}
              aria-label="Start a new retinal screening"
            >
              New Screening
            </Button>
          </Link>
        }
      >
        {/* Demo mode notice */}
        <div className="flex items-center gap-2">
          <DemoBadge />
          <span className="text-xs text-[#52606D] font-clinical">
            Displaying demonstration data. Connect MATLAB backend for live inference.
          </span>
        </div>
      </PageHeader>

      {/* ── KPI cards ────────────────────────────────────────────────────── */}
      <section aria-labelledby="kpi-heading" className="mb-6">
        <h2 id="kpi-heading" className="sr-only">
          Today&apos;s screening overview
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <KPICard
            label="Screenings Today"
            value={DEMO_KPI.screeningsToday}
            trend="up"
            trendValue="+3 vs yesterday"
            context="Since 8:00 AM"
            icon={<ScanLine size={16} />}
            ariaLabel={`Screenings today: ${DEMO_KPI.screeningsToday}`}
          />
          <KPICard
            label="Referable Cases"
            value={DEMO_KPI.referableCases}
            context="Require clinical review"
            icon={<AlertCircle size={16} />}
            isAlert={DEMO_KPI.referableCases > 0}
            ariaLabel={`Referable cases: ${DEMO_KPI.referableCases}`}
          />
          <KPICard
            label="Pending Reviews"
            value={DEMO_KPI.pendingReviews}
            trend="up"
            trendValue="4 high priority"
            context="Awaiting clinician review"
            icon={<Clock size={16} />}
            ariaLabel={`Pending reviews: ${DEMO_KPI.pendingReviews}`}
          />
          <KPICard
            label="Ungradable Images"
            value={DEMO_KPI.ungradableImages}
            context="Need recapture"
            icon={<ImageOff size={16} />}
            ariaLabel={`Ungradable images: ${DEMO_KPI.ungradableImages}`}
          />
        </div>
      </section>

      {/* ── Recent Screenings ─────────────────────────────────────────────── */}
      <section aria-labelledby="recent-heading">
        <Card padding="none">
          <CardHeader className="px-5 pt-5 pb-0">
            <div className="flex items-center gap-2">
              <CalendarDays size={16} className="text-[#52606D]" aria-hidden />
              <CardTitle>Recent Screenings</CardTitle>
            </div>
            <Link
              href="/history"
              className="flex items-center gap-1 text-xs font-medium text-[#0F766E] hover:text-[#0D655E] hover:underline transition-colors focus-visible:outline-2 focus-visible:outline-[#0F766E] focus-visible:outline-offset-1 rounded-[4px]"
              aria-label="View full screening history"
            >
              View all
              <ArrowRight size={13} aria-hidden />
            </Link>
          </CardHeader>

          {/* Demo data notice inside table section */}
          <div className="px-5 py-2 flex items-center gap-1.5">
            <DemoBadge />
            <span className="text-[11px] text-[#7B8794]">
              Sample data — not real patients
            </span>
          </div>

          <div className="px-5 pb-5">
            <DataTable<ScreeningRecord>
              columns={COLUMNS}
              data={DEMO_SCREENING_RECORDS}
              getRowKey={(row) => row.screeningId}
              caption="Recent screening records"
            />
          </div>
        </Card>
      </section>

      {/* ── Clinical workflow reminder (bottom) ──────────────────────────── */}
      <div className="mt-6 p-4 rounded-[12px] bg-[#E0F2FE] border border-[#7DD3FC] flex items-start gap-3">
        <div className="shrink-0 mt-0.5">
          <AlertCircle size={16} className="text-[#0369A1]" aria-hidden />
        </div>
        <div>
          <p className="text-sm font-semibold text-[#0369A1] mb-0.5">
            AI screening results require human review
          </p>
          <p className="text-xs text-[#0369A1] font-clinical leading-relaxed">
            AI predictions support, but do not replace, evaluation by a qualified healthcare professional.
            All referable results should be reviewed by a clinician before patient management decisions are made.
          </p>
        </div>
      </div>
    </AppShell>
  );
}
