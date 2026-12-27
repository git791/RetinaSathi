/**
 * QualityResultPanel — NetraMitra Screening Component
 *
 * Full quality assessment outcome display.
 * Handles GOOD / BORDERLINE / UNGRADABLE outcomes.
 *
 * CRITICAL RULE — UNGRADABLE:
 *   The AI screening pipeline STOPS here.
 *   The "Continue to Screening" CTA is NOT shown.
 *   User must upload another image.
 */
import React from 'react';
import {
  CheckCircle,
  AlertTriangle,
  XCircle,
  ArrowRight,
  UploadCloud,
  Sparkles,
} from 'lucide-react';
import type { QualityAssessment } from '@/types/screening';
import { Button } from '@/components/ui/Button';
import { QualityIndicator } from './QualityIndicator';

interface QualityResultPanelProps {
  quality: QualityAssessment;
  imageUrl: string;
  onContinue: () => void;
  onUploadAnother: () => void;
  isLoading?: boolean;
}

export const QualityResultPanel: React.FC<QualityResultPanelProps> = ({
  quality,
  imageUrl,
  onContinue,
  onUploadAnother,
  isLoading = false,
}) => {
  const { overallStatus } = quality;

  // ── GOOD ──────────────────────────────────────────────────────────────────
  if (overallStatus === 'GOOD') {
    return (
      <div className="space-y-6" role="region" aria-label="Quality assessment result: Image Ready">
        {/* Status banner */}
        <div className="flex items-start gap-3 p-4 rounded-[12px] bg-[#DCFCE7] border border-[#86EFAC]">
          <CheckCircle size={20} className="text-[#15803D] shrink-0 mt-0.5" aria-hidden />
          <div>
            <p className="text-sm font-semibold text-[#15803D]">Image Ready</p>
            <p className="text-sm text-[#15803D] font-clinical mt-0.5">
              The image quality is acceptable for AI-assisted screening.
            </p>
          </div>
        </div>

        {/* Quality metrics */}
        <div className="grid grid-cols-3 gap-3">
          <QualityIndicator label="Focus" status={quality.focusStatus} score={quality.focusScore} />
          <QualityIndicator label="Illumination" status={quality.illuminationStatus} score={quality.illuminationScore} />
          <QualityIndicator label="Field of View" status={quality.fieldOfViewStatus} score={quality.fieldOfViewScore} />
        </div>

        <Button
          variant="primary"
          size="lg"
          rightIcon={<ArrowRight size={18} />}
          onClick={onContinue}
          isLoading={isLoading}
          aria-label="Continue to AI screening analysis"
        >
          Continue to Screening
        </Button>
      </div>
    );
  }

  // ── BORDERLINE ────────────────────────────────────────────────────────────
  if (overallStatus === 'BORDERLINE') {
    return (
      <div className="space-y-6" role="region" aria-label="Quality assessment result: Enhancement Applied">
        {/* Status banner */}
        <div className="flex items-start gap-3 p-4 rounded-[12px] bg-[#FEF3C7] border border-[#FCD34D]">
          <Sparkles size={20} className="text-[#B45309] shrink-0 mt-0.5" aria-hidden />
          <div>
            <p className="text-sm font-semibold text-[#B45309]">Enhancement Applied</p>
            <p className="text-sm text-[#B45309] font-clinical mt-0.5">
              Image quality is borderline. Enhancement has been applied before screening.
              Results may be less reliable than high-quality images.
            </p>
          </div>
        </div>

        {/* Image comparison */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <p className="text-xs font-semibold text-[#52606D] uppercase tracking-wide mb-2">Original</p>
            <div className="rounded-[8px] overflow-hidden border border-[#D9E2EC] bg-[#0E2537] flex items-center justify-center" style={{ minHeight: 140 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imageUrl}
                alt="Original retinal image before enhancement"
                className="max-h-[160px] w-auto object-contain"
              />
            </div>
          </div>
          <div>
            <p className="text-xs font-semibold text-[#52606D] uppercase tracking-wide mb-2">Enhanced</p>
            <div className="rounded-[8px] overflow-hidden border border-[#FCD34D] bg-[#0E2537] flex items-center justify-center relative" style={{ minHeight: 140 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imageUrl}
                alt="Retinal image after quality enhancement"
                className="max-h-[160px] w-auto object-contain"
                style={{ filter: 'contrast(1.12) brightness(1.06) saturate(1.05)' }}
              />
              <span className="absolute bottom-2 right-2 text-[10px] font-bold bg-[#FCD34D] text-[#92400E] px-1.5 py-0.5 rounded">
                ENHANCED
              </span>
            </div>
          </div>
        </div>

        {/* Quality metrics */}
        <div className="grid grid-cols-3 gap-3">
          <QualityIndicator label="Focus" status={quality.focusStatus} score={quality.focusScore} />
          <QualityIndicator label="Illumination" status={quality.illuminationStatus} score={quality.illuminationScore} />
          <QualityIndicator label="Field of View" status={quality.fieldOfViewStatus} score={quality.fieldOfViewScore} />
        </div>

        <div className="flex items-center gap-3">
          <Button variant="outline" size="md" onClick={onUploadAnother} disabled={isLoading}>
            Upload Another Image
          </Button>
          <Button
            variant="primary"
            size="lg"
            rightIcon={<ArrowRight size={18} />}
            onClick={onContinue}
            isLoading={isLoading}
            aria-label="Continue to AI screening analysis with enhanced image"
          >
            Continue to Screening
          </Button>
        </div>
      </div>
    );
  }

  // ── UNGRADABLE — PIPELINE STOPS ───────────────────────────────────────────
  return (
    <div className="space-y-6" role="region" aria-label="Quality assessment result: Image Not Suitable">
      {/* Status banner */}
      <div className="flex items-start gap-3 p-4 rounded-[12px] bg-[#FEE2E2] border border-[#FECACA]">
        <XCircle size={20} className="text-[#B91C1C] shrink-0 mt-0.5" aria-hidden />
        <div>
          <p className="text-sm font-semibold text-[#B91C1C]">Image Not Suitable</p>
          <p className="text-sm text-[#B91C1C] font-clinical mt-0.5">
            The image could not be reliably assessed. AI screening has not been performed.
            Please capture another retinal image.
          </p>
        </div>
      </div>

      {/* Quality metrics */}
      <div className="grid grid-cols-3 gap-3">
        <QualityIndicator label="Focus" status={quality.focusStatus} score={quality.focusScore} />
        <QualityIndicator label="Illumination" status={quality.illuminationStatus} score={quality.illuminationScore} />
        <QualityIndicator label="Field of View" status={quality.fieldOfViewStatus} score={quality.fieldOfViewScore} />
      </div>

      {/* Actionable recapture guidance */}
      {quality.recaptureGuidance && quality.recaptureGuidance.length > 0 && (
        <div className="p-4 rounded-[12px] border border-[#D9E2EC] bg-[#F7FAFC]">
          <p className="text-sm font-semibold text-[#102A43] mb-3">
            Recapture Guidance
          </p>
          <ul className="space-y-2">
            {quality.recaptureGuidance.map((tip, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-[#52606D] font-clinical">
                <span className="shrink-0 w-5 h-5 rounded-full bg-[#D9E2EC] flex items-center justify-center text-[10px] font-bold text-[#52606D] mt-0.5" aria-hidden>
                  {i + 1}
                </span>
                {tip}
              </li>
            ))}
          </ul>
        </div>
      )}

      <AlertTriangle size={16} className="hidden" aria-hidden />

      <Button
        variant="primary"
        size="lg"
        leftIcon={<UploadCloud size={18} />}
        onClick={onUploadAnother}
        aria-label="Upload another retinal image"
      >
        Upload Another Image
      </Button>
    </div>
  );
};
