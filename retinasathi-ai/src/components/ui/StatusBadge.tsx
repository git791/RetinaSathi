/**
 * StatusBadge — NetraMitra Clinical UI Component
 *
 * ACCESSIBILITY RULE: Status must NEVER be communicated by color alone.
 * This component always includes text and an icon for every status.
 * Ref: WCAG 1.4.1, NetraMitra spec §20.
 *
 * Covers:
 *   - Referral status (NON-REFERABLE / REFERABLE)
 *   - Quality status (GOOD / BORDERLINE / UNGRADABLE)
 *   - Review status (PENDING / AGREED / OVERRIDDEN / SPECIALIST_REQUESTED)
 *   - DR level (0-4)
 */
import React from 'react';
import {
  CheckCircle,
  AlertTriangle,
  XCircle,
  Clock,
  UserCheck,
  Edit3,
  Stethoscope,
  Check,
  Circle,
  ChevronsUp,
  OctagonAlert,
} from 'lucide-react';
import type {
  ReferralStatus,
  QualityStatus,
  ReviewStatus,
} from '@/types/screening';

// ─── Referral Status Badge ────────────────────────────────────────────────────

interface ReferralBadgeProps {
  status: ReferralStatus;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const referralConfig: Record<
  ReferralStatus,
  { label: string; icon: React.ElementType; textColor: string; bgColor: string; borderColor: string }
> = {
  'NON-REFERABLE': {
    label: 'Non-Referable',
    icon: CheckCircle,
    textColor: '#15803D',
    bgColor: '#DCFCE7',
    borderColor: '#86EFAC',
  },
  'REFERABLE': {
    label: 'Referable',
    icon: AlertTriangle,
    textColor: '#B91C1C',
    bgColor: '#FEE2E2',
    borderColor: '#FECACA',
  },
};

export const ReferralBadge: React.FC<ReferralBadgeProps> = ({
  status,
  size = 'md',
  className = '',
}) => {
  const config = referralConfig[status];
  const Icon = config.icon;
  const iconSize = size === 'sm' ? 12 : size === 'lg' ? 16 : 14;
  const textSize = size === 'sm' ? 'text-xs' : size === 'lg' ? 'text-sm font-semibold' : 'text-xs font-semibold';
  const padding  = size === 'sm' ? 'px-2 py-0.5' : size === 'lg' ? 'px-3 py-1.5' : 'px-2.5 py-1';

  return (
    <span
      role="status"
      aria-label={`Referral status: ${config.label}`}
      className={[
        'inline-flex items-center gap-1.5 rounded-[6px] border whitespace-nowrap shrink-0',
        padding, textSize, className,
      ].filter(Boolean).join(' ')}
      style={{
        color: config.textColor,
        backgroundColor: config.bgColor,
        borderColor: config.borderColor,
      }}
    >
      <Icon size={iconSize} aria-hidden />
      {config.label}
    </span>
  );
};

// ─── Quality Status Badge ─────────────────────────────────────────────────────

interface QualityBadgeProps {
  status: QualityStatus;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const qualityConfig: Record<
  QualityStatus,
  { label: string; icon: React.ElementType; textColor: string; bgColor: string; borderColor: string }
> = {
  GOOD: {
    label: 'Image Ready',
    icon: CheckCircle,
    textColor: '#15803D',
    bgColor: '#DCFCE7',
    borderColor: '#86EFAC',
  },
  BORDERLINE: {
    label: 'Enhancement Applied',
    icon: AlertTriangle,
    textColor: '#B45309',
    bgColor: '#FEF3C7',
    borderColor: '#FCD34D',
  },
  UNGRADABLE: {
    label: 'Needs Recapture',
    icon: XCircle,
    textColor: '#B91C1C',
    bgColor: '#FEE2E2',
    borderColor: '#FECACA',
  },
};

export const QualityBadge: React.FC<QualityBadgeProps> = ({
  status,
  size = 'md',
  className = '',
}) => {
  const config = qualityConfig[status];
  const Icon = config.icon;
  const iconSize = size === 'sm' ? 12 : size === 'lg' ? 16 : 14;
  const textSize = size === 'sm' ? 'text-xs' : size === 'lg' ? 'text-sm font-semibold' : 'text-xs font-semibold';
  const padding  = size === 'sm' ? 'px-2 py-0.5' : size === 'lg' ? 'px-3 py-1.5' : 'px-2.5 py-1';

  return (
    <span
      role="status"
      aria-label={`Image quality: ${config.label}`}
      className={[
        'inline-flex items-center gap-1.5 rounded-[6px] border whitespace-nowrap shrink-0',
        padding, textSize, className,
      ].filter(Boolean).join(' ')}
      style={{
        color: config.textColor,
        backgroundColor: config.bgColor,
        borderColor: config.borderColor,
      }}
    >
      <Icon size={iconSize} aria-hidden />
      {config.label}
    </span>
  );
};

// ─── Review Status Badge ──────────────────────────────────────────────────────

interface ReviewBadgeProps {
  status: ReviewStatus;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const reviewConfig: Record<
  ReviewStatus,
  { label: string; icon: React.ElementType; textColor: string; bgColor: string; borderColor: string }
> = {
  PENDING: {
    label: 'Pending Review',
    icon: Clock,
    textColor: '#B45309',
    bgColor: '#FEF3C7',
    borderColor: '#FCD34D',
  },
  AGREED: {
    label: 'Review Agreed',
    icon: UserCheck,
    textColor: '#15803D',
    bgColor: '#DCFCE7',
    borderColor: '#86EFAC',
  },
  OVERRIDDEN: {
    label: 'Overridden',
    icon: Edit3,
    textColor: '#0369A1',
    bgColor: '#E0F2FE',
    borderColor: '#7DD3FC',
  },
  SPECIALIST_REQUESTED: {
    label: 'Specialist Review',
    icon: Stethoscope,
    textColor: '#6D28D9',
    bgColor: '#F5F3FF',
    borderColor: '#C4B5FD',
  },
};

export const ReviewBadge: React.FC<ReviewBadgeProps> = ({
  status,
  size = 'md',
  className = '',
}) => {
  const config = reviewConfig[status];
  const Icon = config.icon;
  const iconSize = size === 'sm' ? 12 : size === 'lg' ? 16 : 14;
  const textSize = size === 'sm' ? 'text-xs' : size === 'lg' ? 'text-sm font-semibold' : 'text-xs font-semibold';
  const padding  = size === 'sm' ? 'px-2 py-0.5' : size === 'lg' ? 'px-3 py-1.5' : 'px-2.5 py-1';

  return (
    <span
      role="status"
      aria-label={`Review status: ${config.label}`}
      className={[
        'inline-flex items-center gap-1.5 rounded-[6px] border whitespace-nowrap shrink-0',
        padding, textSize, className,
      ].filter(Boolean).join(' ')}
      style={{
        color: config.textColor,
        backgroundColor: config.bgColor,
        borderColor: config.borderColor,
      }}
    >
      <Icon size={iconSize} aria-hidden />
      {config.label}
    </span>
  );
};

// ─── DR Level Badge ───────────────────────────────────────────────────────────

interface DRLevelBadgeProps {
  level: 0 | 1 | 2 | 3 | 4;
  showClass?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const drLevelConfig: Record<
  0 | 1 | 2 | 3 | 4,
  { label: string; shortLabel: string; icon: React.ElementType; textColor: string; bgColor: string; borderColor: string }
> = {
  0: { label: 'No DR',            shortLabel: 'L0', icon: Check,         textColor: '#1B5E3F', bgColor: '#E3F4EA', borderColor: '#A7DFC0' },
  1: { label: 'Mild',             shortLabel: 'L1', icon: Circle,        textColor: '#285A8C', bgColor: '#E5F0FA', borderColor: '#B3D3EE' },
  2: { label: 'Moderate',         shortLabel: 'L2', icon: AlertTriangle, textColor: '#735200', bgColor: '#FFF3CC', borderColor: '#F3D27A' },
  3: { label: 'Severe',           shortLabel: 'L3', icon: ChevronsUp,    textColor: '#9A3F0B', bgColor: '#FFE8D9', borderColor: '#F6B892' },
  4: { label: 'Proliferative',    shortLabel: 'L4', icon: OctagonAlert,  textColor: '#8E1B3A', bgColor: '#FCE4EA', borderColor: '#F0A8BA' },
};

export const DRLevelBadge: React.FC<DRLevelBadgeProps> = ({
  level,
  showClass = true,
  size = 'md',
  className = '',
}) => {
  const config = drLevelConfig[level];
  const Icon = config.icon;
  const textSize = size === 'sm' ? 'text-xs' : size === 'lg' ? 'text-sm font-semibold' : 'text-xs font-semibold';
  const padding  = size === 'sm' ? 'px-2 py-0.5' : size === 'lg' ? 'px-3 py-1.5' : 'px-2.5 py-1';

  return (
    <span
      role="status"
      aria-label={`DR level ${level}: ${config.label}`}
      className={[
        'inline-flex items-center gap-1.5 rounded-[6px] border font-mono-score whitespace-nowrap shrink-0',
        padding, textSize, className,
      ].filter(Boolean).join(' ')}
      style={{
        color: config.textColor,
        backgroundColor: config.bgColor,
        borderColor: config.borderColor,
      }}
    >
      <Icon size={size === 'sm' ? 12 : 14} aria-hidden />
      Level {level}{showClass ? ` · ${config.label}` : ''}
    </span>
  );
};

// ─── Demo Source Badge ────────────────────────────────────────────────────────

export const DemoBadge: React.FC<{ className?: string }> = ({ className = '' }) => (
  <span
    role="status"
    aria-label="Demonstration data — not real patient data"
    className={[
      'inline-flex items-center gap-1.5 px-2.5 py-1 whitespace-nowrap shrink-0',
      'text-xs font-semibold rounded-[6px]',
      'bg-[#FEF3C7] text-[#B45309] border border-[#FCD34D]',
      'demo-pulse',
      className,
    ].filter(Boolean).join(' ')}
  >
    <AlertTriangle size={12} aria-hidden />
    Demo Data
  </span>
);
