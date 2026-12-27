/**
 * KPICard — NetraMitra Dashboard Component
 *
 * Large metric display for dashboard overview.
 * Includes: label, value, optional trend, optional context.
 */
import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { Card } from './Card';

interface KPICardProps {
  label: string;
  value: number | string;
  trend?: 'up' | 'down' | 'stable';
  trendValue?: string;
  /** Additional context line below the value */
  context?: string;
  /** Lucide icon component */
  icon?: React.ReactNode;
  /** Whether this KPI represents a concerning metric (highlights border) */
  isAlert?: boolean;
  /** aria-label override for the card */
  ariaLabel?: string;
  className?: string;
}

const trendConfig = {
  up: {
    icon: TrendingUp,
    label: 'Trending up',
  },
  down: {
    icon: TrendingDown,
    label: 'Trending down',
  },
  stable: {
    icon: Minus,
    label: 'Stable',
  },
};

export const KPICard: React.FC<KPICardProps> = ({
  label,
  value,
  trend,
  trendValue,
  context,
  icon,
  isAlert = false,
  ariaLabel,
  className = '',
}) => {
  const TrendIcon = trend ? trendConfig[trend].icon : null;

  return (
    <Card
      as="article"
      aria-label={ariaLabel ?? `${label}: ${value}`}
      className={[
        'flex flex-col gap-3',
        isAlert ? 'border-[#FECACA]' : '',
        className,
      ].filter(Boolean).join(' ')}
    >
      <div className="flex items-start justify-between">
        <p className="text-sm font-medium text-[#52606D] leading-tight">{label}</p>
        {icon && (
          <span className="text-[#7B8794] p-1.5 rounded-[6px] bg-[#F7FAFC]" aria-hidden>
            {icon}
          </span>
        )}
      </div>

      <div className="flex items-end justify-between gap-2">
        <p
          className={[
            'text-[2rem] font-bold leading-none tracking-tight font-[Inter,sans-serif]',
            isAlert ? 'text-[#B91C1C]' : 'text-[#102A43]',
          ].filter(Boolean).join(' ')}
        >
          {value}
        </p>

        {trend && TrendIcon && trendValue && (
          <span
            className="flex items-center gap-1 text-xs font-medium pb-0.5"
            style={{ color: trend === 'up' ? '#15803D' : trend === 'down' ? '#B91C1C' : '#52606D' }}
            aria-label={`${trendConfig[trend].label}: ${trendValue}`}
          >
            <TrendIcon size={13} aria-hidden />
            {trendValue}
          </span>
        )}
      </div>

      {context && (
        <p className="text-xs text-[#7B8794] leading-snug -mt-1">{context}</p>
      )}
    </Card>
  );
};
