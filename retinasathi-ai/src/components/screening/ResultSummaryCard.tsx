/**
 * ResultSummaryCard — NetraMitra Screening Component
 *
 * Structured clinical summary showing the three separated layers:
 *   1. AI Prediction  (DR level, confidence)
 *   2. Referral Recommendation  (NON-REFERABLE / REFERABLE)
 *   3. Human Clinical Decision  (pending / agreed / overridden)
 *
 * These must NEVER be merged into a single "diagnosis" field.
 * Spec §10.
 */
import React from 'react';
import { Clock } from 'lucide-react';
import type { ScreeningResult } from '@/types/screening';
import { DR_CLASS_MAP } from '@/types/screening';
import { Card } from '@/components/ui/Card';
import { ReferralBadge, QualityBadge, ReviewBadge, DRLevelBadge, DemoBadge } from '@/components/ui/StatusBadge';
import { ConfidenceBar } from '@/components/ui/ConfidenceBar';

interface ResultSummaryCardProps {
  result: ScreeningResult;
  isDemo?: boolean;
}

const Row: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div className="flex items-start justify-between gap-4 py-3 border-b border-[#D9E2EC] last:border-0">
    <span className="text-sm text-[#52606D] shrink-0 w-36">{label}</span>
    <div className="flex-1 flex justify-end">{children}</div>
  </div>
);

const SectionHeading: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p className="text-[10px] font-bold uppercase tracking-widest text-[#7B8794] mt-4 mb-1 first:mt-0">
    {children}
  </p>
);

export const ResultSummaryCard: React.FC<ResultSummaryCardProps> = ({
  result,
  isDemo = true,
}) => {
  const isReferable = result.referralStatus === 'REFERABLE';

  return (
    <Card className="space-y-1">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-bold text-[#102A43]">AI Screening Result</h2>
        {isDemo && <DemoBadge />}
      </div>

      {/* ── Layer 1: AI Prediction ──────────────────────────────────────────── */}
      <SectionHeading>AI Prediction</SectionHeading>

      <Row label="Predicted Grade">
        <DRLevelBadge
          level={result.predictedLevel}
          showClass
          size="md"
        />
      </Row>

      <Row label="DR Classification">
        <span className="text-sm font-semibold text-[#102A43]">
          {DR_CLASS_MAP[result.predictedLevel]}
        </span>
      </Row>

      {/* Confidence bar takes its own block */}
      <div className="py-3 border-b border-[#D9E2EC]">
        <ConfidenceBar confidence={result.confidence} showDisclaimer={false} />
      </div>

      {/* ── Layer 2: Referral Recommendation ───────────────────────────────── */}
      <SectionHeading>Referral Recommendation</SectionHeading>

      <Row label="Referral Status">
        <ReferralBadge status={result.referralStatus} size="md" />
      </Row>

      <Row label="Image Quality">
        <QualityBadge status={result.qualityStatus} size="md" />
      </Row>

      {result.wasEnhanced && (
        <Row label="Processing">
          <span className="text-xs text-[#B45309] font-medium">Enhancement applied</span>
        </Row>
      )}

      {/* Recommendation text */}
      <div
        className={[
          'mt-2 p-3 rounded-[8px] text-sm font-clinical leading-relaxed',
          isReferable
            ? 'bg-[#FEE2E2] text-[#B91C1C] border border-[#FECACA]'
            : 'bg-[#DCFCE7] text-[#15803D] border border-[#86EFAC]',
        ].filter(Boolean).join(' ')}
        role="note"
        aria-label="Screening recommendation"
      >
        {result.recommendation}
      </div>

      {/* ── Layer 3: Human Clinical Decision ───────────────────────────────── */}
      <SectionHeading>Human Clinical Review</SectionHeading>

      {result.clinicalReview ? (
        <>
          <Row label="Review Status">
            <ReviewBadge status={result.clinicalReview.reviewStatus} size="md" />
          </Row>
          <Row label="Reviewed by">
            <span className="text-sm text-[#102A43]">{result.clinicalReview.reviewer}</span>
          </Row>
          {result.clinicalReview.reviewNotes && (
            <Row label="Notes">
              <span className="text-sm text-[#52606D] font-clinical text-right">
                {result.clinicalReview.reviewNotes}
              </span>
            </Row>
          )}
        </>
      ) : (
        <div className="flex items-center gap-2 py-3 text-sm text-[#B45309]">
          <Clock size={14} aria-hidden />
          <span className="font-medium">Pending clinical review</span>
        </div>
      )}

      {/* Screening metadata */}
      <div className="pt-3 mt-2 border-t border-[#D9E2EC] text-xs text-[#7B8794] space-y-1">
        <p><span className="font-medium">Screening ID:</span> {result.screeningId}</p>
        {result.patientId && <p><span className="font-medium">Patient ID:</span> {result.patientId}</p>}
        {result.eye && <p><span className="font-medium">Eye:</span> {result.eye === 'RIGHT' ? 'Right eye' : 'Left eye'}</p>}
        <p><span className="font-medium">Processed:</span> {new Date(result.timestamp).toLocaleString()}</p>
        {isDemo && (
          <p className="text-[#B45309] font-medium mt-2">
            ⚠ Demonstration result — not real patient data
          </p>
        )}
      </div>
    </Card>
  );
};
