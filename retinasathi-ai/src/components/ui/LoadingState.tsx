/**
 * LoadingState — NetraMitra UI Component
 *
 * Never show blank screens. Spec §31.
 * Variants: skeleton (for content placeholders) | spinner | pipeline (for AI processing)
 */
import React from 'react';
import { Loader2 } from 'lucide-react';

// ─── Skeleton ─────────────────────────────────────────────────────────────────

interface SkeletonProps {
  className?: string;
  'aria-label'?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({ className = '', ...rest }) => (
  <div
    role="status"
    aria-label={rest['aria-label'] ?? 'Loading…'}
    className={[
      'animate-pulse rounded-[6px] bg-[#EEF4F9]',
      className,
    ].filter(Boolean).join(' ')}
  />
);

// ─── Skeleton Card ─────────────────────────────────────────────────────────────

export const SkeletonCard: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div
    className={[
      'bg-white border border-[#D9E2EC] rounded-[12px] p-5 space-y-3',
      className,
    ].filter(Boolean).join(' ')}
    role="status"
    aria-label="Loading…"
  >
    <Skeleton className="h-4 w-1/3" />
    <Skeleton className="h-8 w-1/2" />
    <Skeleton className="h-3 w-2/3" />
  </div>
);

// ─── Skeleton Table Row ────────────────────────────────────────────────────────

export const SkeletonTableRow: React.FC<{ cols?: number }> = ({ cols = 6 }) => (
  <tr aria-hidden>
    {Array.from({ length: cols }).map((_, i) => (
      <td key={i} className="px-4 py-3">
        <Skeleton className={`h-4 ${i === 0 ? 'w-24' : i % 2 === 0 ? 'w-16' : 'w-20'}`} />
      </td>
    ))}
  </tr>
);

// ─── Spinner ──────────────────────────────────────────────────────────────────

interface SpinnerProps {
  size?: number;
  label?: string;
  className?: string;
}

export const Spinner: React.FC<SpinnerProps> = ({
  size = 24,
  label = 'Loading…',
  className = '',
}) => (
  <div className={['flex flex-col items-center gap-3', className].filter(Boolean).join(' ')} role="status">
    <Loader2
      size={size}
      className="animate-spin text-[#0F766E]"
      aria-hidden
    />
    <span className="sr-only">{label}</span>
    <p className="text-sm text-[#52606D]">{label}</p>
  </div>
);

// ─── Full Page Loading ────────────────────────────────────────────────────────

export const PageLoading: React.FC<{ message?: string }> = ({
  message = 'Loading…',
}) => (
  <div className="flex-1 flex items-center justify-center min-h-[400px]">
    <Spinner size={32} label={message} />
  </div>
);
