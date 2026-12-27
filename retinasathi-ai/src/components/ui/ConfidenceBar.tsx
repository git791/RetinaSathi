/**
 * ConfidenceBar — NetraMitra UI Component
 *
 * Compact confidence display with progress bar.
 * IMPORTANT: Never imply confidence equals clinical certainty.
 * Spec §25.
 */
import React from 'react';

interface ConfidenceBarProps {
  /** Confidence as 0–1 (e.g. 0.9782) */
  confidence: number;
  /** Show the disclaimer text below */
  showDisclaimer?: boolean;
  className?: string;
}

export const ConfidenceBar: React.FC<ConfidenceBarProps> = ({
  confidence,
  showDisclaimer = true,
  className = '',
}) => {
  const pct = Math.round(confidence * 1000) / 10; // e.g. 97.8

  // Colour is informational only — also shown in the label text
  const barColor =
    pct >= 85 ? '#15803D' : pct >= 65 ? '#B45309' : '#B91C1C';
  const confidenceLabel =
    pct >= 85 ? 'High model confidence' : pct >= 65 ? 'Moderate model confidence' : 'Low model confidence — review recommended';

  return (
    <div className={className}>
      <div className="flex items-baseline justify-between mb-2">
        <span className="text-xs font-semibold uppercase tracking-wide text-[#52606D]">
          Model Confidence
        </span>
        <span
          className="text-2xl font-bold tabular-nums text-[#102A43] leading-none"
          aria-label={`Model confidence: ${pct.toFixed(1)} percent`}
        >
          {pct.toFixed(1)}%
        </span>
      </div>

      {/* Progress bar */}
      <div
        className="h-2 w-full rounded-full bg-[#EEF4F9] overflow-hidden"
        role="meter"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Model confidence ${pct.toFixed(1)}%`}
      >
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, backgroundColor: barColor }}
        />
      </div>

      <p className="mt-1.5 text-xs font-medium" style={{ color: barColor }}>
        {confidenceLabel}
      </p>

      {showDisclaimer && (
        <p className="mt-2 text-xs text-[#7B8794] font-clinical leading-relaxed">
          Model confidence reflects the AI prediction for this image and does not replace clinical judgment.
        </p>
      )}
    </div>
  );
};
