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

import React, { useState } from 'react';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';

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

  return (
    <div className="flex h-full bg-[#F7FAFC] print:bg-white">
      {/* Sidebar */}
      <div className="print:hidden">
        <Sidebar
          mobileOpen={mobileMenuOpen}
          onMobileClose={() => setMobileMenuOpen(false)}
        />
      </div>

      {/* Main column — offset by sidebar width on desktop */}
      <div className="flex flex-col flex-1 min-h-0 lg:ml-[220px] print:ml-0 transition-[margin] duration-200">
        {/* Topbar */}
        <div className="sticky top-0 z-20 print:hidden">
          <Topbar
            breadcrumbs={breadcrumbs}
            onMobileMenuToggle={() => setMobileMenuOpen((o) => !o)}
            systemStatus={systemStatus}
          />
          {systemStatus === 'demo' && (
            <div
              role="status"
              aria-live="polite"
              className="bg-[#FFFBEB] border-b border-[#FDE68A] px-4 py-2 text-xs sm:text-sm text-[#92400E] flex items-center justify-center gap-2 text-center"
            >
              <span className="inline-flex items-center px-2 py-0.5 rounded font-semibold bg-[#FEF3C7] text-[#92400E] border border-[#F59E0B]/40">
                Demo data
              </span>
              <span>
                Mock mode active — sample records and simulated screening results are shown and are not real clinical outputs.
              </span>
            </div>
          )}
        </div>

        {/* Scrollable main content */}
        <main
          className="flex-1 overflow-y-auto print:overflow-visible"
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

          <div className="px-6 py-6 max-w-[1400px] mx-auto animate-fade-in">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};
