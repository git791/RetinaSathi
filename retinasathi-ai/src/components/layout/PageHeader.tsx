/**
 * PageHeader — NetraMitra Layout Component
 *
 * Reusable page title section with optional subtitle and action slot.
 */
import React from 'react';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  /** Slot for primary CTAs / action buttons — renders to the right */
  actions?: React.ReactNode;
  /** Additional content below the title row */
  children?: React.ReactNode;
  className?: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  subtitle,
  actions,
  children,
  className = '',
}) => (
  <div className={['mb-6', className].filter(Boolean).join(' ')}>
    <div className="flex items-start justify-between gap-4 flex-wrap">
      <div>
        <h1 className="text-[1.5rem] font-bold text-[#102A43] leading-tight">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-1 text-sm text-[#52606D] font-clinical">
            {subtitle}
          </p>
        )}
      </div>
      {actions && (
        <div className="flex items-center gap-3 shrink-0">
          {actions}
        </div>
      )}
    </div>
    {children && <div className="mt-4">{children}</div>}
  </div>
);
