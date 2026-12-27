/**
 * QualityIndicator — NetraMitra Screening Component
 *
 * Single quality metric card (Focus / Illumination / Field of View).
 * Status is always communicated with both icon and text — never color alone.
 */
import React from 'react';
import { CheckCircle, AlertTriangle, XCircle, Loader2 } from 'lucide-react';
import type { QualityStatus } from '@/types/screening';

type CheckStatus = 'checking' | QualityStatus;

interface QualityIndicatorProps {
  label: string;
  status: CheckStatus;
  score?: number;
  description?: string;
}

const statusConfig: Record<
  CheckStatus,
  { icon: React.ElementType; label: string; textColor: string; bgColor: string; borderColor: string }
> = {
  checking: {
    icon: Loader2,
    label: 'Checking…',
    textColor: '#0369A1',
    bgColor: '#E0F2FE',
    borderColor: '#7DD3FC',
  },
  GOOD: {
    icon: CheckCircle,
    label: 'Good',
    textColor: '#15803D',
    bgColor: '#DCFCE7',
    borderColor: '#86EFAC',
  },
  BORDERLINE: {
    icon: AlertTriangle,
    label: 'Borderline',
    textColor: '#B45309',
    bgColor: '#FEF3C7',
    borderColor: '#FCD34D',
  },
  UNGRADABLE: {
    icon: XCircle,
    label: 'Poor',
    textColor: '#B91C1C',
    bgColor: '#FEE2E2',
    borderColor: '#FECACA',
  },
};

export const QualityIndicator: React.FC<QualityIndicatorProps> = ({
  label,
  status,
  score,
  description,
}) => {
  const cfg = statusConfig[status];
  const Icon = cfg.icon;
  const isChecking = status === 'checking';

  return (
    <div
      className="flex flex-col gap-3 p-4 rounded-[12px] border bg-white"
      style={{ borderColor: cfg.borderColor }}
      role="status"
      aria-label={`${label}: ${cfg.label}`}
      aria-busy={isChecking}
    >
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-[#102A43]">{label}</span>
        <span
          className="flex items-center gap-1.5 text-xs font-semibold px-2 py-0.5 rounded-[6px]"
          style={{ color: cfg.textColor, backgroundColor: cfg.bgColor }}
        >
          <Icon
            size={13}
            aria-hidden
            className={isChecking ? 'animate-spin' : ''}
          />
          {cfg.label}
        </span>
      </div>

      {/* Score bar */}
      {score !== undefined && !isChecking && (
        <div>
          <div
            className="h-1.5 w-full rounded-full bg-[#EEF4F9] overflow-hidden"
            role="meter"
            aria-valuenow={Math.round(score * 100)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`${label} score: ${Math.round(score * 100)}%`}
          >
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{ width: `${score * 100}%`, backgroundColor: cfg.textColor }}
            />
          </div>
          <p className="mt-1 text-xs text-[#7B8794] tabular-nums">
            {Math.round(score * 100)}%
          </p>
        </div>
      )}

      {description && (
        <p className="text-xs text-[#52606D] font-clinical leading-snug">{description}</p>
      )}
    </div>
  );
};
