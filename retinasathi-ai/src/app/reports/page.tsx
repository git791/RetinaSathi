'use client';
/**
 * Reports List Page — NetraMitra
 * Route: /reports
 */
import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { Search, FileText, ArrowRight, X, Filter } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { DemoBadge, ReferralBadge, DRLevelBadge } from '@/components/ui/StatusBadge';
import { ReviewCaseStatusBadge } from '@/components/review/ReviewStatusBadge';
import { Spinner } from '@/components/ui/LoadingState';
import { screeningService } from '@/services/screeningService';
import type { ReviewCase } from '@/types/review';
import type { ReportFilters } from '@/types/report';

const BREADCRUMBS = [
  { label: 'Overview', href: '/dashboard' },
  { label: 'Reports' },
];

export default function ReportsPage() {
  const [reports, setReports] = useState<ReviewCase[]>([]);
  const [filters, setFilters] = useState<ReportFilters>({ status: 'ALL', search: '' });
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Debounce search input
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedSearch(filters.search ?? ''), 300);
    return () => clearTimeout(handler);
  }, [filters.search]);

  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(async () => {
      if (cancelled) return;
      setIsLoading(true);
      try {
        const res = await screeningService.getReports({
          status: filters.status,
          search: debouncedSearch,
        });
        if (!cancelled && res.success && res.data) {
          setReports(res.data);
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [filters.status, debouncedSearch]);

  return (
    <AppShell breadcrumbs={BREADCRUMBS} systemStatus="demo">
      <PageHeader
        title="Reports"
        subtitle="View and export AI-assisted retinal screening reports."
        actions={<DemoBadge />}
      />

      {/* Demo notice */}
      <div className="mb-6 flex items-center gap-2 px-4 py-2.5 rounded-[8px] bg-[#FEF3C7] border border-[#FCD34D] text-[#B45309] text-xs font-clinical">
        <FileText size={14} aria-hidden />
        <span>
          <strong>Demo Data</strong> — Demonstration reports — not real patients.
        </span>
      </div>

      <Card padding="none">
        {/* Toolbar */}
        <div className="px-5 py-4 border-b border-[#D9E2EC] flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <h2 className="text-sm font-semibold text-[#102A43]">
              All Reports {!isLoading && `(${reports.length})`}
            </h2>
            {isLoading && <Spinner size={16} label="Loading reports…" />}
          </div>
          
          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="relative w-full md:w-64">
              <Search
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#7B8794]"
                aria-hidden
              />
              <input
                type="search"
                value={filters.search}
                onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                placeholder="Search ID or Patient…"
                aria-label="Search reports"
                className="w-full h-9 pl-8 pr-8 text-xs rounded-[8px] border border-[#D9E2EC] bg-white text-[#102A43] placeholder:text-[#7B8794] focus:outline-none focus:ring-2 focus:ring-[#0F766E] focus:border-[#0F766E]"
              />
              {filters.search && (
                <button
                  onClick={() => setFilters(prev => ({ ...prev, search: '' }))}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-[#7B8794] hover:text-[#102A43]"
                  aria-label="Clear search"
                >
                  <X size={13} />
                </button>
              )}
            </div>

            <select
              value={filters.status}
              onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value as ReportFilters['status'] }))}
              aria-label="Filter by Status"
              className="h-9 px-3 text-xs font-medium rounded-[8px] border border-[#D9E2EC] bg-[#F7FAFC] text-[#102A43] focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
            >
              <option value="ALL">All Statuses</option>
              <option value="REFERABLE">Referable</option>
              <option value="NON-REFERABLE">Non-Referable</option>
              <option value="UNGRADABLE">Ungradable</option>
              <option value="PENDING_REVIEW">Pending Review</option>
              <option value="REVIEWED">Reviewed</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm" aria-label="Screening reports">
            <thead>
              <tr className="border-b border-[#D9E2EC] bg-[#F7FAFC]">
                {[
                  'Report ID', 'Patient', 'Eye', 'DR Grade', 'Confidence',
                  'Referral', 'Clinical Review', 'Date', 'Action'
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
              {!isLoading && reports.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-4 py-16 text-center">
                    <FileText size={24} className="mx-auto text-[#7B8794] mb-3" aria-hidden />
                    <p className="text-sm font-semibold text-[#102A43] mb-1">No reports found</p>
                    <p className="text-xs text-[#52606D]">Try adjusting your search or filters.</p>
                  </td>
                </tr>
              )}
              {reports.map((r) => {
                const isUngradable = r.qualityStatus === 'UNGRADABLE';
                return (
                  <tr
                    key={r.screeningId}
                    className="border-b border-[#EEF4F9] hover:bg-[#F7FAFC] transition-colors"
                  >
                    <td className="px-4 py-3 font-mono text-xs text-[#0F766E] whitespace-nowrap">
                      {r.screeningId.replace('SCR', 'RPT')}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-[#102A43] text-xs">{r.patientName ?? r.patientId}</p>
                      <p className="text-[11px] text-[#7B8794]">{r.patientId}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#52606D] whitespace-nowrap">
                      {r.eye === 'RIGHT' ? 'Right' : 'Left'}
                    </td>
                    <td className="px-4 py-3">
                      {isUngradable ? (
                        <span className="text-xs text-[#B91C1C] font-semibold">Ungradable</span>
                      ) : r.predictedLevel !== null ? (
                        <DRLevelBadge level={r.predictedLevel} showClass={false} size="sm" />
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#102A43] tabular-nums whitespace-nowrap">
                      {!isUngradable && r.confidence !== null ? `${(r.confidence * 100).toFixed(1)}%` : '—'}
                    </td>
                    <td className="px-4 py-3">
                      {r.referralStatus ? <ReferralBadge status={r.referralStatus} size="sm" /> : <span className="text-xs text-[#7B8794]">N/A</span>}
                    </td>
                    <td className="px-4 py-3">
                      <ReviewCaseStatusBadge status={r.reviewStatus} size="sm" />
                    </td>
                    <td className="px-4 py-3 text-xs text-[#7B8794] whitespace-nowrap">
                      {new Date(r.screeningTimestamp).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <Link href={`/reports/${r.screeningId}`} tabIndex={-1}>
                        <Button
                          variant="outline"
                          size="sm"
                          rightIcon={<ArrowRight size={13} />}
                          aria-label={`View report for ${r.screeningId}`}
                        >
                          View
                        </Button>
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </AppShell>
  );
}
