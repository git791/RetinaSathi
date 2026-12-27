'use client';
/**
 * Patient Detail & Screening Timeline — NetraMitra
 * Route: /patients/[id]
 */
import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  User,
  Activity,
  AlertCircle,
  Eye as EyeIcon,
  Filter,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/Card';
import { KPICard } from '@/components/ui/KPICard';
import { Button } from '@/components/ui/Button';
import { DemoBadge, ReferralBadge, QualityBadge, DRLevelBadge } from '@/components/ui/StatusBadge';
import { ReviewCaseStatusBadge } from '@/components/review/ReviewStatusBadge';
import { PageLoading, Spinner } from '@/components/ui/LoadingState';
import { screeningService } from '@/services/screeningService';
import type { Patient, PatientHistoryFilters } from '@/types/patient';
import type { ReviewCase } from '@/types/review';
import { CLINICAL_DECISION_LABELS, CLINICIAN_GRADE_OPTIONS } from '@/types/review';

export default function PatientDetailPage() {
  const params = useParams<{ id: string }>();
  const patientId = params.id;

  const [patient, setPatient] = useState<Patient | null>(null);
  const [history, setHistory] = useState<ReviewCase[]>([]);
  const [filters, setFilters] = useState<PatientHistoryFilters>({ eye: 'ALL', status: 'ALL' });
  const [isLoadingPatient, setIsLoadingPatient] = useState(true);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const breadcrumbs = [
    { label: 'Overview', href: '/dashboard' },
    { label: 'Patients', href: '/patients' },
    { label: patient?.name || patientId },
  ];

  // Load Patient
  useEffect(() => {
    let cancelled = false;
    const loadP = async () => {
      try {
        const res = await screeningService.getPatient(patientId);
        if (cancelled) return;
        if (res.success && res.data) {
          setPatient(res.data);
        } else {
          setError(res.error?.userMessage ?? 'Patient record not found.');
        }
      } catch {
        if (!cancelled) setError('An unexpected error occurred.');
      } finally {
        if (!cancelled) setIsLoadingPatient(false);
      }
    };
    loadP();
    return () => { cancelled = true; };
  }, [patientId]);

  // Load History
  useEffect(() => {
    let cancelled = false;
    Promise.resolve().then(async () => {
      if (cancelled) return;
      setIsLoadingHistory(true);
      try {
        const res = await screeningService.getPatientScreeningHistory(patientId, filters);
        if (!cancelled && res.success && res.data) {
          setHistory(res.data);
        }
      } finally {
        if (!cancelled) setIsLoadingHistory(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [patientId, filters]);

  const setFilter = (patch: Partial<PatientHistoryFilters>) => setFilters({ ...filters, ...patch });

  // ── Render ──────────────────────────────────────────────────────────────────

  if (isLoadingPatient) {
    return (
      <AppShell breadcrumbs={breadcrumbs} systemStatus="demo">
        <PageLoading message="Loading patient record…" />
      </AppShell>
    );
  }

  if (error || !patient) {
    return (
      <AppShell breadcrumbs={breadcrumbs} systemStatus="demo">
        <Card className="flex flex-col items-center py-12 gap-4 text-center max-w-md mx-auto">
          <div className="w-12 h-12 rounded-full bg-[#FEE2E2] flex items-center justify-center">
            <AlertCircle size={22} className="text-[#B91C1C]" />
          </div>
          <h2 className="text-base font-bold text-[#102A43]">Patient record not found</h2>
          <p className="text-sm text-[#52606D] font-clinical">{error}</p>
          <Link href="/patients" tabIndex={-1}>
            <Button variant="primary" size="md" leftIcon={<User size={16} />}>
              Return to Patients
            </Button>
          </Link>
        </Card>
      </AppShell>
    );
  }

  return (
    <AppShell breadcrumbs={breadcrumbs} systemStatus="demo">
      <PageHeader
        title={patient.name ?? patientId}
        subtitle={patient.name ? patientId : 'Patient Record'}
        actions={
          <div className="flex items-center gap-3">
            <DemoBadge />
            <Link href="/patients" tabIndex={-1}>
              <Button variant="outline" size="sm" leftIcon={<ArrowLeft size={14} />}>
                Patients
              </Button>
            </Link>
          </div>
        }
      />

      <div className="mb-6 flex items-center gap-2 px-4 py-2.5 rounded-[8px] bg-[#FEF3C7] border border-[#FCD34D] text-[#B45309] text-xs font-clinical">
        <User size={14} aria-hidden />
        <span>
          <strong>Demo Data</strong> — Demonstration records — not real patients.
        </span>
      </div>

      {/* ── Patient Summary ────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        <KPICard
          label="Patient ID"
          value={patient.patientId}
        />
        <KPICard
          label="Age / Sex"
          value={`${patient.age ?? '—'} / ${patient.sex ?? '—'}`}
        />
        <KPICard
          label="Available Screenings"
          value={patient.screeningCount ?? 0}
        />
        <KPICard
          label="Last Screening"
          value={patient.lastSeenDate ? new Date(patient.lastSeenDate).toLocaleDateString() : '—'}
        />
        <KPICard
          label="Location"
          value={patient.facility ?? '—'}
        />
      </div>

      {/* ── Screening History ──────────────────────────────────────────────── */}
      <div className="mb-4">
        <h2 className="text-base font-bold text-[#102A43]">Screening History</h2>
        <p className="text-xs text-[#52606D] font-clinical">AI-assisted screening records</p>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#102A43]">
            <Filter size={14} />
            Filters:
          </div>
          
          {/* Eye Filter */}
          <select
            value={filters.eye}
            onChange={(e) => setFilter({ eye: e.target.value as PatientHistoryFilters['eye'] })}
            aria-label="Filter by Eye"
            className="h-8 px-3 text-xs font-medium rounded-[8px] border border-[#D9E2EC] bg-[#F7FAFC] text-[#102A43] focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
          >
            <option value="ALL">All Eyes</option>
            <option value="LEFT">Left Eye</option>
            <option value="RIGHT">Right Eye</option>
          </select>

          {/* Status Filter */}
          <select
            value={filters.status}
            onChange={(e) => setFilter({ status: e.target.value as PatientHistoryFilters['status'] })}
            aria-label="Filter by Status"
            className="h-8 px-3 text-xs font-medium rounded-[8px] border border-[#D9E2EC] bg-[#F7FAFC] text-[#102A43] focus:outline-none focus:ring-2 focus:ring-[#0F766E]"
          >
            <option value="ALL">All Outcomes</option>
            <option value="REFERABLE">Referable</option>
            <option value="NON-REFERABLE">Non-Referable</option>
            <option value="UNGRADABLE">Ungradable</option>
            <option value="PENDING_REVIEW">Pending Review</option>
            <option value="REVIEWED">Reviewed</option>
          </select>
          
          {isLoadingHistory && <Spinner size={14} label="Loading…" />}
        </div>
      </Card>

      {/* Timeline */}
      <div className="space-y-6">
        {!isLoadingHistory && history.length === 0 && (
          <Card className="text-center py-12">
            <Activity size={24} className="mx-auto text-[#7B8794] mb-3" aria-hidden />
            <p className="text-sm font-semibold text-[#102A43]">No screening records found</p>
            <p className="text-xs text-[#52606D] font-clinical">Adjust filters or start a new screening.</p>
          </Card>
        )}

        {history.map((record) => {
          const isUngradable = record.qualityStatus === 'UNGRADABLE';
          const clinicianGradeLabel = record.clinicianGrade !== undefined
            ? CLINICIAN_GRADE_OPTIONS.find((o) => String(o.value) === String(record.clinicianGrade))?.label
            : '—';

          return (
            <Card key={record.screeningId} padding="md" className="relative overflow-hidden border-[#D9E2EC]">
              {/* Colored left border based on eye */}
              <div className={`absolute left-0 top-0 bottom-0 w-1 ${record.eye === 'RIGHT' ? 'bg-[#0F766E]' : 'bg-[#0369A1]'}`} />
              
              <div className="flex flex-col xl:flex-row gap-6 justify-between items-start ml-2">
                
                {/* Meta */}
                <div className="min-w-[200px]">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-bold text-[#102A43]">{record.screeningId}</span>
                  </div>
                  <div className="text-xs text-[#7B8794] space-y-0.5 font-clinical">
                    <p>{new Date(record.screeningTimestamp).toLocaleString()}</p>
                    <p className={`font-semibold ${record.eye === 'RIGHT' ? 'text-[#0F766E]' : 'text-[#0369A1]'}`}>
                      {record.eye === 'RIGHT' ? 'Right Eye' : 'Left Eye'}
                    </p>
                  </div>
                </div>

                {/* Content block */}
                <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-6">
                  
                  {/* Column 1: AI Prediction */}
                  <div className="space-y-2">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-[#7B8794]">AI Prediction</p>
                    {isUngradable ? (
                      <div>
                        <p className="text-sm font-semibold text-[#B91C1C]">Image Not Gradable</p>
                        <p className="text-xs text-[#52606D]">Recapture recommended</p>
                      </div>
                    ) : (
                      <>
                        {record.predictedLevel !== null && (
                          <DRLevelBadge level={record.predictedLevel} showClass size="sm" />
                        )}
                        <p className="text-xs text-[#52606D] font-clinical">
                          {record.confidence !== null ? `${(record.confidence * 100).toFixed(1)}% confidence` : ''}
                        </p>
                      </>
                    )}
                  </div>

                  {/* Column 2: Details */}
                  <div className="space-y-2">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-[#7B8794]">Details</p>
                    <div className="space-y-1.5">
                      <div>
                        <span className="text-xs text-[#52606D] mr-2">Referral:</span>
                        {record.referralStatus ? <ReferralBadge status={record.referralStatus} size="sm" /> : <span className="text-xs text-[#7B8794]">N/A</span>}
                      </div>
                      <div>
                        <span className="text-xs text-[#52606D] mr-2">Quality:</span>
                        <QualityBadge status={record.qualityStatus} size="sm" />
                      </div>
                    </div>
                  </div>

                  {/* Column 3: Clinical Review */}
                  <div className="space-y-2 border-l-0 md:border-l border-[#EEF4F9] md:pl-6">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-[#7B8794]">Clinical Review</p>
                    <div className="mb-2">
                      <ReviewCaseStatusBadge status={record.reviewStatus} size="sm" />
                    </div>
                    {record.reviewStatus === 'COMPLETED' && (
                      <div className="text-xs space-y-1 font-clinical bg-[#F7FAFC] p-2 rounded-[6px] border border-[#D9E2EC]">
                        <p className="text-[#102A43] font-medium">{record.clinicalDecision ? CLINICAL_DECISION_LABELS[record.clinicalDecision] : 'Completed'}</p>
                        {record.clinicalDecision === 'OVERRIDE_AI' && (
                          <p className="text-[#0369A1] font-semibold">Clinician grade: {clinicianGradeLabel}</p>
                        )}
                        <p className="text-[#7B8794]">By {record.reviewer}</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="shrink-0 flex items-center justify-end xl:mt-0 mt-2 w-full xl:w-auto ml-auto">
                  <Link href={`/screening/${record.screeningId}/result`} tabIndex={-1}>
                    <Button variant="outline" size="sm" leftIcon={<EyeIcon size={14} />}>
                      View Result
                    </Button>
                  </Link>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </AppShell>
  );
}
