/**
 * Button — NetraMitra UI Component
 *
 * Variants: primary | secondary | ghost | destructive | outline
 * Sizes: sm | md | lg
 *
 * Always has visible focus state for accessibility.
 * Never uses color as sole differentiator.
 */
import React from 'react';
import { Loader2 } from 'lucide-react';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'destructive' | 'outline';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  /** Full width */
  fullWidth?: boolean;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary: [
    'bg-[#0F766E] text-white',
    'hover:bg-[#0D655E]',
    'active:bg-[#0B5A54]',
    'border border-[#0F766E]',
    'shadow-sm',
  ].join(' '),

  secondary: [
    'bg-[#12304A] text-white',
    'hover:bg-[#0D2236]',
    'active:bg-[#091C2D]',
    'border border-[#12304A]',
    'shadow-sm',
  ].join(' '),

  outline: [
    'bg-white text-[#12304A]',
    'hover:bg-[#F7FAFC]',
    'active:bg-[#EEF4F9]',
    'border border-[#D9E2EC]',
    'hover:border-[#B8C5D0]',
  ].join(' '),

  ghost: [
    'bg-transparent text-[#12304A]',
    'hover:bg-[#F7FAFC]',
    'active:bg-[#EEF4F9]',
    'border border-transparent',
  ].join(' '),

  destructive: [
    'bg-[#B91C1C] text-white',
    'hover:bg-[#991B1B]',
    'active:bg-[#7F1D1D]',
    'border border-[#B91C1C]',
    'shadow-sm',
  ].join(' '),
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-sm gap-1.5',
  md: 'h-10 px-4 text-sm gap-2',
  lg: 'h-11 px-6 text-base gap-2',
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      isLoading = false,
      leftIcon,
      rightIcon,
      fullWidth = false,
      disabled,
      className = '',
      children,
      ...rest
    },
    ref
  ) => {
    const isDisabled = disabled || isLoading;

    return (
      <button
        ref={ref}
        disabled={isDisabled}
        aria-disabled={isDisabled}
        aria-busy={isLoading}
        className={[
          'inline-flex items-center justify-center',
          'font-medium font-[Inter,sans-serif]',
          'rounded-[8px]',
          'transition-colors duration-150',
          'cursor-pointer select-none',
          'focus-visible:outline-2 focus-visible:outline-[#0F766E] focus-visible:outline-offset-2',
          isDisabled ? 'opacity-50 cursor-not-allowed pointer-events-none' : '',
          fullWidth ? 'w-full' : '',
          variantStyles[variant],
          sizeStyles[size],
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        {...rest}
      >
        {isLoading ? (
          <Loader2 className="animate-spin shrink-0" size={16} aria-hidden />
        ) : leftIcon ? (
          <span className="shrink-0" aria-hidden>{leftIcon}</span>
        ) : null}
        {children}
        {!isLoading && rightIcon ? (
          <span className="shrink-0" aria-hidden>{rightIcon}</span>
        ) : null}
      </button>
    );
  }
);

Button.displayName = 'Button';
