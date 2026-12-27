'use client';

/**
 * Topbar — NetraMitra Layout Component
 *
 * Top navigation bar containing:
 * - Mobile menu toggle
 * - Breadcrumb / page context
 * - System status indicator
 * - User/profile area
 */

import React from 'react';
import Link from 'next/link';
import { Menu, Circle, User, ChevronRight } from 'lucide-react';
import { LanguageSwitcher } from '@/components/i18n/LanguageProvider';

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface TopbarProps {
  breadcrumbs?: BreadcrumbItem[];
  onMobileMenuToggle?: () => void;
  /** 'live' = backend connected, 'demo' = mock mode, 'offline' = disconnected */
  systemStatus?: 'live' | 'demo' | 'offline';
  userName?: string;
  userRole?: string;
}

const statusConfig = {
  live: {
    label: 'System online',
    color: '#15803D',
    dotColor: '#22C55E',
  },
  demo: {
    label: 'Demo mode',
    color: '#B45309',
    dotColor: '#F59E0B',
  },
  offline: {
    label: 'Backend offline',
    color: '#B91C1C',
    dotColor: '#EF4444',
  },
};

export const Topbar: React.FC<TopbarProps> = ({
  breadcrumbs = [],
  onMobileMenuToggle,
  systemStatus = 'demo',
  userName = 'Dr. Sharma',
  userRole = 'Ophthalmologist',
}) => {
  const status = statusConfig[systemStatus];

  return (
    <header
      className="h-[64px] bg-white border-b border-[#D9E2EC] flex items-center px-2.5 sm:px-4 gap-2 sm:gap-4 min-w-0 overflow-hidden"
      role="banner"
    >
      {/* Mobile menu button */}
      <button
        onClick={onMobileMenuToggle}
        className="lg:hidden p-2 rounded-[6px] text-[#52606D] hover:bg-[#F7FAFC] hover:text-[#102A43] transition-colors focus-visible:outline-2 focus-visible:outline-[#0F766E] focus-visible:outline-offset-1"
        aria-label="Open navigation menu"
        aria-haspopup="dialog"
      >
        <Menu size={20} aria-hidden />
      </button>

      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="flex-1 min-w-0 overflow-hidden pr-1">
        {breadcrumbs.length > 0 ? (
          <ol className="flex items-center gap-1.5 text-xs sm:text-sm min-w-0" role="list">
            {breadcrumbs.map((crumb, index) => {
              const isLast = index === breadcrumbs.length - 1;
              return (
                <li
                  key={index}
                  className={[
                    'items-center gap-1.5 min-w-0',
                    isLast ? 'flex flex-1 min-w-0' : 'hidden sm:flex shrink-0',
                  ].join(' ')}
                >
                  {index > 0 && (
                    <ChevronRight
                      size={14}
                      className="text-[#7B8794] shrink-0 hidden sm:inline"
                      aria-hidden
                    />
                  )}
                  {isLast || !crumb.href ? (
                    <span
                      className={isLast ? 'font-semibold text-[#102A43] truncate block' : 'text-[#52606D] truncate'}
                      aria-current={isLast ? 'page' : undefined}
                    >
                      {crumb.label}
                    </span>
                  ) : (
                    <Link
                      href={crumb.href}
                      className="text-[#52606D] hover:text-[#102A43] transition-colors hover:underline truncate"
                    >
                      {crumb.label}
                    </Link>
                  )}
                </li>
              );
            })}
          </ol>
        ) : (
          <p className="text-sm font-semibold text-[#102A43] truncate">NetraMitra</p>
        )}
      </nav>

      {/* Right side: language + system status + user */}
      <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
        <LanguageSwitcher variant="light" />

        {/* System status */}
        <div
          className="hidden sm:flex items-center gap-1.5"
          role="status"
          aria-label={status.label}
          aria-live="polite"
        >
          <Circle
            size={8}
            className="fill-current shrink-0"
            style={{ color: status.dotColor }}
            aria-hidden
          />
          <span className="text-xs font-medium" style={{ color: status.color }}>
            {status.label}
          </span>
        </div>

        {/* Divider */}
        <div className="hidden sm:block w-px h-5 bg-[#D9E2EC]" aria-hidden />

        {/* User */}
        <button
          className="flex items-center gap-2 px-2 py-1.5 rounded-[8px] hover:bg-[#F7FAFC] transition-colors focus-visible:outline-2 focus-visible:outline-[#0F766E] focus-visible:outline-offset-1"
          aria-label={`User profile: ${userName}, ${userRole}`}
          aria-haspopup="menu"
        >
          <div
            className="w-7 h-7 rounded-full bg-[#12304A] flex items-center justify-center shrink-0"
            aria-hidden
          >
            <User size={14} className="text-white" />
          </div>
          <div className="hidden md:block text-left">
            <p className="text-xs font-semibold text-[#102A43] leading-tight">{userName}</p>
            <p className="text-[10px] text-[#7B8794] leading-tight">{userRole}</p>
          </div>
        </button>
      </div>
    </header>
  );
};
