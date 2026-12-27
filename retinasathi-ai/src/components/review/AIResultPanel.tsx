/**
 * AIResultPanel — NetraMitra Review Component
 *
 * Read-only display of the AI screening result for the review workflow.
 * Labels strictly follow clinical language rules.
 * Three-layer separation is preserved: AI Prediction / Referral / Human Review.
 *
 * NEVER label anything here as "diagnosis" or "confirmed".
 */
import React from 'react';
import { Info } from 'lucide-react';
import type { ReviewCase } from '@/types/review';
import { ReferralBadge, QualityBadge, DRLevelBadge } from '@/components/ui/StatusBadge';
import { ConfidenceBar } from '@/components/ui/ConfidenceBar';

interface AIResultPanelProps {
  reviewCase: ReviewCase;
}

const Row: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div className="flex items-start justify-between gap-4 py-2.5 border-b border-[#EEF4F9] last:border-0">
    <span className="text-xs text-[#52606D] shrink-0 leading-5">{label}</span>
    <div className="flex justify-end">{children}</div>
  </div>
);

const SectionLabel: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p className="text-[10px] font-bold uppercase tracking-widest text-[#7B8794] mt-4 mb-2 first:mt-0">
    {children}
  </p>
);

export const AIResultPanel: React.FC<AIResultPanelProps> = ({ reviewCase }) => {
  const isUngradable = reviewCase.qualityStatus === 'UNGRADABLE';

  return (
    <section aria-label="AI screening result" className="space-y-0.5">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-bold text-[#102A43]">AI Screening Result</h3>
        <span className="text-[10px] text-[#7B8794] font-medium">Read-only · Immutable</span>
      </div>

      {/* ── Layer 1: AI Prediction ─────────────────────────────────────────── */}
      <SectionLabel>AI Prediction</SectionLabel>

      {isUngradable ? (
        <div className="py-3 px-3 rounded-[8px] bg-[#FEE2E2] border border-[#FECACA]">
          <p className="text-sm font-semibold text-[#B91C1C]">Image not gradable</p>
          <p className="text-xs text-[#B91C1C] font-clinical mt-0.5">
            AI screening was not performed — recapture required.
          </p>
        </div>
      ) : (
        <>
          <Row label="Predicted Grade">
            {reviewCase.predictedLevel !== null ? (
              <DRLevelBadge level={reviewCase.predictedLevel} showClass size="sm" />
            ) : (
              <span className="text-xs text-[#7B8794]">—</span>
            )}
          </Row>
          {reviewCase.confidence !== null && (
            <div className="py-2.5 border-b border-[#EEF4F9]">
              <ConfidenceBar confidence={reviewCase.confidence} showDisclaimer={false} />
            </div>
          )}
        </>
      )}

      {/* ── Layer 2: Referral Recommendation ──────────────────────────────── */}
      <SectionLabel>Referral Recommendation</SectionLabel>

      <Row label="Referral">
        {reviewCase.referralStatus ? (
          <ReferralBadge status={reviewCase.referralStatus} size="sm" />
        ) : (
          <span className="text-xs text-[#7B8794]">N/A — Ungradable</span>
        )}
      </Row>

      <Row label="Image Quality">
        <QualityBadge status={reviewCase.qualityStatus} size="sm" />
      </Row>

      {reviewCase.wasEnhanced && (
        <Row label="Processing">
          <span className="text-xs text-[#B45309] font-medium">Enhancement applied</span>
        </Row>
      )}

      {/* Disclaimer */}
      <div className="flex items-start gap-2 mt-3 px-3 py-2.5 rounded-[8px] bg-[#E0F2FE] border border-[#7DD3FC]">
        <Info size={13} className="text-[#0369A1] shrink-0 mt-0.5" aria-hidden />
        <p className="text-[11px] text-[#0369A1] font-clinical leading-relaxed">
          This is an AI-assisted screening result. It does not constitute a clinical diagnosis.
          Your review decision is recorded separately and independently.
        </p>
      </div>
    </section>
  );
};
