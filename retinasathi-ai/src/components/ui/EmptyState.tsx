/**
 * EmptyState — NetraMitra UI Component
 *
 * Every empty state must tell the user what to do next.
 * Spec §30.
 */
import React from 'react';
import { Button } from './Button';

interface EmptyStateAction {
  label: string;
  onClick?: () => void;
  href?: string;
}

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  primaryAction?: EmptyStateAction;
  secondaryAction?: EmptyStateAction;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  primaryAction,
  secondaryAction,
  className = '',
}) => (
  <div
    className={[
      'flex flex-col items-center justify-center text-center py-12 px-6',
      className,
    ].filter(Boolean).join(' ')}
    role="status"
    aria-label={title}
  >
    {icon && (
      <div
        className="w-14 h-14 rounded-full bg-[#F7FAFC] border border-[#D9E2EC] flex items-center justify-center text-[#7B8794] mb-4"
        aria-hidden
      >
        {icon}
      </div>
    )}

    <h3 className="text-base font-semibold text-[#102A43] mb-2">{title}</h3>

    {description && (
      <p className="text-sm text-[#52606D] max-w-xs mb-6 font-clinical leading-relaxed">
        {description}
      </p>
    )}

    {(primaryAction || secondaryAction) && (
      <div className="flex items-center gap-3">
        {secondaryAction && (
          <Button variant="outline" size="md" onClick={secondaryAction.onClick}>
            {secondaryAction.label}
          </Button>
        )}
        {primaryAction && (
          <Button variant="primary" size="md" onClick={primaryAction.onClick}>
            {primaryAction.label}
          </Button>
        )}
      </div>
    )}
  </div>
);
