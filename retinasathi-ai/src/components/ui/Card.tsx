/**
 * Card — NetraMitra UI Component
 *
 * Clean surface card with 12px radius and restrained shadow.
 * Variants: default | flat | bordered
 */
import React from 'react';

type CardVariant = 'default' | 'flat' | 'bordered';
type CardPadding = 'none' | 'sm' | 'md' | 'lg';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  padding?: CardPadding;
  as?: React.ElementType;
}

const variantStyles: Record<CardVariant, string> = {
  default:  'bg-white border border-[#D9E2EC] shadow-[0_1px_3px_0_rgba(16,42,67,0.08)]',
  flat:     'bg-white border border-[#D9E2EC]',
  bordered: 'bg-white border-2 border-[#D9E2EC]',
};

const paddingStyles: Record<CardPadding, string> = {
  none: 'p-0',
  sm:   'p-4',
  md:   'p-5',
  lg:   'p-6',
};

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ variant = 'default', padding = 'md', as: Tag = 'div', className = '', children, ...rest }, ref) => (
    <Tag
      ref={ref}
      className={[
        'rounded-[12px]',
        variantStyles[variant],
        paddingStyles[padding],
        className,
      ].filter(Boolean).join(' ')}
      {...rest}
    >
      {children}
    </Tag>
  )
);

Card.displayName = 'Card';

// ─── Card sub-components ──────────────────────────────────────────────────────

export const CardHeader: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className = '',
  children,
  ...rest
}) => (
  <div
    className={['flex items-start justify-between gap-4 mb-4', className].filter(Boolean).join(' ')}
    {...rest}
  >
    {children}
  </div>
);

export const CardTitle: React.FC<React.HTMLAttributes<HTMLHeadingElement>> = ({
  className = '',
  children,
  ...rest
}) => (
  <h3
    className={['text-base font-semibold text-[#102A43] leading-tight', className].filter(Boolean).join(' ')}
    {...rest}
  >
    {children}
  </h3>
);

export const CardDescription: React.FC<React.HTMLAttributes<HTMLParagraphElement>> = ({
  className = '',
  children,
  ...rest
}) => (
  <p
    className={['text-sm text-[#52606D] leading-relaxed', className].filter(Boolean).join(' ')}
    {...rest}
  >
    {children}
  </p>
);

export const CardFooter: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className = '',
  children,
  ...rest
}) => (
  <div
    className={['flex items-center gap-3 mt-4 pt-4 border-t border-[#D9E2EC]', className].filter(Boolean).join(' ')}
    {...rest}
  >
    {children}
  </div>
);
