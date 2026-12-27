/**
 * Badge — NetraMitra UI Component
 *
 * Generic small label/tag badge.
 * For clinical status, use StatusBadge instead.
 */
import React from 'react';

type BadgeVariant = 'default' | 'secondary' | 'teal' | 'navy' | 'sky';
type BadgeSize = 'sm' | 'md';

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  size?: BadgeSize;
}

const variantStyles: Record<BadgeVariant, string> = {
  default:   'bg-[#F7FAFC] text-[#52606D] border border-[#D9E2EC]',
  secondary: 'bg-[#EEF4F9] text-[#12304A] border border-[#D9E2EC]',
  teal:      'bg-[#CCFBF1] text-[#0F766E] border border-[#99F6E4]',
  navy:      'bg-[#12304A] text-white border border-[#12304A]',
  sky:       'bg-[#E0F2FE] text-[#0369A1] border border-[#7DD3FC]',
};

const sizeStyles: Record<BadgeSize, string> = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-2.5 py-1 text-xs',
};

export const Badge: React.FC<BadgeProps> = ({
  variant = 'default',
  size = 'md',
  className = '',
  children,
  ...rest
}) => (
  <span
    className={[
      'inline-flex items-center gap-1 font-medium rounded-[6px]',
      variantStyles[variant],
      sizeStyles[size],
      className,
    ].filter(Boolean).join(' ')}
    {...rest}
  >
    {children}
  </span>
);
