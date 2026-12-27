/**
 * ReviewStatusBadge / ReviewPriorityBadge — NetraMitra Review Components
 *
 * Badge components specific to the review workflow.
 * All statuses use icon + text — never color alone.
 */
import React from 'react';
import { Clock, Loader2, CheckCircle, AlertTriangle, Minus } from 'lucide-react';
import type { ReviewCaseStatus, ReviewPriority } from '@/types/review';

// ─── Review Case Status Badge ─────────────────────────────────────────────────

interface ReviewCaseStatusBadgeProps {
  status: ReviewCaseStatus;
  size?: 'sm' | 'md';
}

const reviewCaseStatusConfig: Record<
  ReviewCaseStatus,
  { label: string; icon: React.ElementType; textColor: string; bgColor: string; borderColor: string; spin?: boolean }
> = {
  PENDING: {
    label: 'Pending',
    icon: Clock,
    textColor: '#B45309',
    bgColor: '#FEF3C7',
    borderColor: '#FCD34D',
  },
  IN_REVIEW: {
    label: 'In Review',
    icon: Loader2,
    textColor: '#0369A1',
    bgColor: '#E0F2FE',
    borderColor: '#7DD3FC',
    spin: true,
  },
  COMPLETED: {
    label: 'Reviewed',
    icon: CheckCircle,
    textColor: '#15803D',
    bgColor: '#DCFCE7',
    borderColor: '#86EFAC',
  },
};

export const ReviewCaseStatusBadge: React.FC<ReviewCaseStatusBadgeProps> = ({
  status,
  size = 'sm',
}) => {
  const cfg = reviewCaseStatusConfig[status];
  const Icon = cfg.icon;
  return (
    <span
      role="status"
      aria-label={`Review status: ${cfg.label}`}
      className={[
        'inline-flex items-center gap-1.5 rounded-[6px] border',
        size === 'sm' ? 'px-2 py-0.5 text-xs font-semibold' : 'px-2.5 py-1 text-xs font-semibold',
      ].filter(Boolean).join(' ')}
      style={{ color: cfg.textColor, backgroundColor: cfg.bgColor, borderColor: cfg.borderColor }}
    >
      <Icon size={12} aria-hidden className={cfg.spin ? 'animate-spin' : ''} />
      {cfg.label}
    </span>
  );
};

// ─── Review Priority Badge ─────────────────────────────────────────────────────

interface ReviewPriorityBadgeProps {
  priority: ReviewPriority;
  size?: 'sm' | 'md';
}

export const ReviewPriorityBadge: React.FC<ReviewPriorityBadgeProps> = ({
  priority,
  size = 'sm',
}) => {
  const isHigh = priority === 'HIGH';
  return (
    <span
      role="status"
      aria-label={`Demo review priority: ${priority}`}
      className={[
        'inline-flex items-center gap-1 rounded-[6px] border',
        size === 'sm' ? 'px-1.5 py-0.5 text-[11px] font-bold' : 'px-2 py-0.5 text-xs font-bold',
        isHigh
          ? 'bg-[#FEE2E2] text-[#B91C1C] border-[#FECACA]'
          : 'bg-[#F7FAFC] text-[#52606D] border-[#D9E2EC]',
      ].filter(Boolean).join(' ')}
      title="Demo review priority — not a clinically validated triage algorithm"
    >
      {isHigh ? <AlertTriangle size={10} aria-hidden /> : <Minus size={10} aria-hidden />}
      {priority}
    </span>
  );
};
