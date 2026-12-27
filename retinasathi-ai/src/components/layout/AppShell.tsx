'use client';

/**
 * AppShell — NetraMitra Layout Component
 *
 * Root layout shell composing:
 *   Sidebar (left, persistent, collapsible)
 *   Topbar  (top, fixed height)
 *   Main content area (scrollable)
 *
 * Responsive:
 *   - Desktop: sidebar always visible
 *   - Tablet/mobile: sidebar slides in as overlay
 */

import React, { useEffect, useState } from 'react';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { useTranslation } from '@/components/i18n/LanguageProvider';

interface AppShellProps {
  children: React.ReactNode;
  breadcrumbs?: Array<{ label: string; href?: string }>;
  systemStatus?: 'live' | 'demo' | 'offline';
}

export const AppShell: React.FC<AppShellProps> = ({
  children,
  breadcrumbs,
  systemStatus = 'demo',
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [backendMockMode, setBackendMockMode] = useState(false);
  const { t } = useTranslation();

  useEffect(() => {
    const mode = process.env.NEXT_PUBLIC_SCREENING_MODE || 'mock';
    if (mode !== 'api') return;
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    fetch(`${apiUrl}/health`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && data.matlab === 'not_connected') {
          setBackendMockMode(true);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <div className="flex h-full bg-[#F6F8F7] text-[#10212B] print:bg-white">
      {/* Sidebar */}
      <div className="print:hidden">
        <Sidebar
          mobileOpen={mobileMenuOpen}
          onMobileClose={() => setMobileMenuOpen(false)}
        />
      </div>

      {/* Main column — offset by sidebar width on desktop */}
      <div className="flex flex-col flex-1 min-w-0 min-h-0 lg:ml-[220px] print:ml-0 transition-[margin] duration-200">
        {/* Topbar */}
        <div className="sticky top-0 z-20 print:hidden">
          <Topbar
            breadcrumbs={breadcrumbs}
            onMobileMenuToggle={() => setMobileMenuOpen((o) => !o)}
            systemStatus={systemStatus}
          />
          {(systemStatus === 'demo' || backendMockMode) && (
            <div
              role="status"
              aria-live="polite"
              className="bg-[#FFFBEB] border-b border-[#FDE68A] px-4 py-2 text-xs sm:text-sm text-[#92400E] flex flex-wrap items-center justify-center gap-2 text-center"
            >
              <span className="inline-flex items-center px-2 py-0.5 rounded font-semibold bg-[#FEF3C7] text-[#92400E] border border-[#F59E0B]/40">
                Demo data
              </span>
              <span>
                {backendMockMode
                  ? t.banners.mockMode
                  : `${t.banners.demoData} ${t.banners.mockMode}`}
              </span>
            </div>
          )}
        </div>

        {/* Scrollable main content */}
        <main
          className="flex-1 min-w-0 overflow-y-auto overflow-x-hidden print:overflow-visible"
          id="main-content"
          tabIndex={-1}
        >
          {/* Skip-to-main link target */}
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 z-50 bg-[#0F766E] text-white px-4 py-2 rounded-[6px] text-sm font-medium"
          >
            Skip to main content
          </a>

          <div className="px-4 sm:px-6 py-6 max-w-[1400px] mx-auto min-w-0 animate-fade-in">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};
