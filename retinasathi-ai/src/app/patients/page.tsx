'use client';
/**
 * Patients Page — NetraMitra
 * Route: /patients
 *
 * List of demonstration patients with search capability.
 */
import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { Search, User, Eye, X } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { DemoBadge, ReferralBadge, DRLevelBadge } from '@/components/ui/StatusBadge';
import { Spinner } from '@/components/ui/LoadingState';
import { screeningService } from '@/services/screeningService';
import type { PatientSummary } from '@/types/patient';

const BREADCRUMBS = [
  { label: 'Overview', href: '/dashboard' },
  { label: 'Patients' },
];

export default function PatientsPage() {
  const [patients, setPatients] = useState<PatientSummary[]>([]);
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Debounce search
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedQuery(query), 300);
    return () => clearTimeout(handler);
  }, [query]);

  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(async () => {
      if (cancelled) return;
      setIsLoading(true);
      try {
        const res = await screeningService.getPatients(debouncedQuery);
        if (!cancelled && res.success && res.data) {
          setPatients(res.data);
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [debouncedQuery]);

  return (
    <AppShell breadcrumbs={BREADCRUMBS} systemStatus="demo">
      <PageHeader
        title="Patients"
        subtitle="View screening history and previous AI-assisted retinal screening results."
        actions={<DemoBadge />}
      />

      {/* Demo notice */}
      <div className="mb-6 flex items-center gap-2 px-4 py-2.5 rounded-[8px] bg-[#FEF3C7] border border-[#FCD34D] text-[#B45309] text-xs font-clinical">
        <User size={14} aria-hidden />
        <span>
          <strong>Demo Data</strong> — Demonstration records — not real patients.
        </span>
      </div>

      <Card padding="none">
        {/* Toolbar */}
        <div className="px-5 py-4 border-b border-[#D9E2EC] flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <h2 className="text-sm font-semibold text-[#102A43]">
              Patient Records {!isLoading && `(${patients.length})`}
            </h2>
            {isLoading && <Spinner size={16} label="Loading patients…" />}
          </div>
          
          <div className="relative w-full max-w-sm">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#7B8794]"
              aria-hidden
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by Patient ID or Name…"
              aria-label="Search patients"
              className="w-full h-9 pl-8 pr-8 text-xs rounded-[8px] border border-[#D9E2EC] bg-white text-[#102A43] placeholder:text-[#7B8794] focus:outline-none focus:ring-2 focus:ring-[#0F766E] focus:border-[#0F766E]"
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[#7B8794] hover:text-[#102A43]"
                aria-label="Clear search"
              >
                <X size={13} />
              </button>
            )}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm" aria-label="Patient records">
            <thead>
              <tr className="border-b border-[#D9E2EC] bg-[#F7FAFC]">
                {[
                  'Patient ID', 'Patient', 'Age', 'Latest Eye',
                  'Screenings', 'Latest DR Grade', 'Latest Referral',
                  'Last Screening', 'Action'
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
              {!isLoading && patients.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-4 py-16 text-center">
                    <User size={24} className="mx-auto text-[#7B8794] mb-3" aria-hidden />
                    <p className="text-sm font-semibold text-[#102A43] mb-1">No patients found</p>
                    <p className="text-xs text-[#52606D]">Try a different patient ID or name.</p>
                  </td>
                </tr>
              )}
              {patients.map((p) => (
                <tr
                  key={p.patientId}
                  className="border-b border-[#EEF4F9] hover:bg-[#F7FAFC] transition-colors"
                >
                  <td className="px-4 py-3 font-mono text-xs text-[#0F766E] whitespace-nowrap">
                    {p.patientId}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium text-[#102A43] text-xs">{p.name ?? '—'}</p>
                    {p.facility && <p className="text-[11px] text-[#7B8794]">{p.facility}</p>}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#52606D] whitespace-nowrap">
                    {p.age ?? '—'}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#52606D] whitespace-nowrap">
                    {p.lastEye ? (p.lastEye === 'RIGHT' ? 'Right' : 'Left') : '—'}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#102A43] font-medium whitespace-nowrap">
                    {p.screeningCount}
                  </td>
                  <td className="px-4 py-3">
                    {p.lastPredictedLevel !== null && p.lastPredictedLevel !== undefined ? (
                      <DRLevelBadge level={p.lastPredictedLevel} showClass={false} size="sm" />
                    ) : (
                      <span className="text-xs text-[#7B8794]">{p.screeningCount > 0 ? 'Ungradable' : '—'}</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    {p.lastReferralStatus ? (
                      <ReferralBadge status={p.lastReferralStatus} size="sm" />
                    ) : (
                      <span className="text-xs text-[#7B8794]">{p.screeningCount > 0 ? 'N/A' : '—'}</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#7B8794] whitespace-nowrap">
                    {p.lastSeenDate ? new Date(p.lastSeenDate).toLocaleDateString() : '—'}
                  </td>
                  <td className="px-4 py-3">
                    <Link href={`/patients/${p.patientId}`} tabIndex={-1}>
                      <Button
                        variant="outline"
                        size="sm"
                        leftIcon={<Eye size={13} />}
                        aria-label={`View history for ${p.patientId}`}
                      >
                        History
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
