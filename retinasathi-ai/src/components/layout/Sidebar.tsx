'use client';

/**
 * Sidebar — NetraMitra Layout Component
 *
 * Persistent left navigation sidebar.
 * - Icons + text labels
 * - Clear active state
 * - Collapsible (icon-only mode)
 * - Responsive (collapses to overlay on mobile)
 * - Keyboard accessible
 * - Strong contrast on dark navy background
 */

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  ScanLine,
  ClipboardList,
  Users,
  History,
  FileText,
  BarChart2,
  Network,
  Settings,
  HelpCircle,
  ChevronLeft,
  ChevronRight,
  Eye,
} from 'lucide-react';

// ─── Navigation config ────────────────────────────────────────────────────────

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  /** Badge count (e.g. pending reviews) */
  badge?: number;
}

const PRIMARY_NAV: NavItem[] = [
  { label: 'Overview',      href: '/dashboard',         icon: LayoutDashboard },
  { label: 'New Screening', href: '/screening/new',     icon: ScanLine },
  { label: 'Review Queue',  href: '/review',            icon: ClipboardList },
  { label: 'Patients',      href: '/patients',          icon: Users },
  { label: 'History',       href: '/history',           icon: History },
  { label: 'Reports',       href: '/reports',           icon: FileText },
  { label: 'Analytics',     href: '/analytics',         icon: BarChart2 },
  { label: 'Simulation',    href: '/simulation',        icon: Network },
];

const SECONDARY_NAV: NavItem[] = [
  { label: 'Settings', href: '/settings', icon: Settings },
  { label: 'Help',     href: '/help',     icon: HelpCircle },
];

// ─── Nav Item ─────────────────────────────────────────────────────────────────

interface NavItemProps {
  item: NavItem;
  isActive: boolean;
  isCollapsed: boolean;
}

const SidebarNavItem: React.FC<NavItemProps> = ({ item, isActive, isCollapsed }) => {
  const Icon = item.icon;

  return (
    <Link
      href={item.href}
      aria-label={isCollapsed ? item.label : undefined}
      aria-current={isActive ? 'page' : undefined}
      title={isCollapsed ? item.label : undefined}
      className={[
        'flex items-center gap-3 px-3 py-2.5 rounded-[8px]',
        'text-sm font-medium',
        'transition-colors duration-150',
        'focus-visible:outline-2 focus-visible:outline-[#0F766E] focus-visible:outline-offset-1',
        'relative group',
        isCollapsed ? 'justify-center' : '',
        isActive
          ? 'bg-[#0F766E] text-white'
          : 'text-[#C8D8E8] hover:bg-white/[0.06] hover:text-white',
      ].filter(Boolean).join(' ')}
    >
      <Icon
        size={18}
        aria-hidden
        className={[
          'shrink-0 transition-colors duration-150',
          isActive ? 'text-white' : 'text-[#7A96AE] group-hover:text-white',
        ].filter(Boolean).join(' ')}
      />

      {!isCollapsed && (
        <span className="leading-none flex-1">{item.label}</span>
      )}

      {!isCollapsed && item.badge && item.badge > 0 ? (
        <span
          className="min-w-[18px] h-[18px] px-1 rounded-full bg-[#B91C1C] text-white text-[10px] font-bold flex items-center justify-center"
          aria-label={`${item.badge} pending`}
        >
          {item.badge}
        </span>
      ) : null}

      {/* Tooltip for collapsed mode */}
      {isCollapsed && (
        <span
          className="absolute left-full ml-3 px-2 py-1 rounded-[6px] bg-[#102A43] text-white text-xs whitespace-nowrap pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150 z-50 shadow-lg"
          role="tooltip"
          aria-hidden
        >
          {item.label}
        </span>
      )}
    </Link>
  );
};

// ─── Sidebar ─────────────────────────────────────────────────────────────────

interface SidebarProps {
  /** For mobile: whether overlay sidebar is open */
  mobileOpen?: boolean;
  onMobileClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen = false, onMobileClose }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === '/dashboard') return pathname === '/dashboard' || pathname === '/';
    return pathname.startsWith(href);
  };

  return (
    <>
      {/* Mobile overlay backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          onClick={onMobileClose}
          aria-hidden
        />
      )}

      {/* Sidebar panel */}
      <aside
        className={[
          'fixed top-0 left-0 h-full z-40',
          'flex flex-col',
          'bg-[#0E2537]',
          'shadow-[2px_0_8px_0_rgba(10,24,38,0.18)]',
          'transition-all duration-200 ease-in-out',
          // Width
          isCollapsed ? 'w-[64px]' : 'w-[220px]',
          // Mobile: slide in/out
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
        ].filter(Boolean).join(' ')}
        aria-label="Main navigation"
      >
        {/* ── Brand header ─────────────────────────────────────────────────── */}
        <div
          className={[
            'flex items-center gap-3 px-4 py-4 border-b border-white/10',
            'min-h-[64px]',
            isCollapsed ? 'justify-center px-2' : '',
          ].filter(Boolean).join(' ')}
        >
          {/* Logo mark */}
          <div
            className="shrink-0 w-8 h-8 rounded-[8px] bg-[#0F766E] flex items-center justify-center"
            aria-hidden
          >
            <Eye size={16} className="text-white" />
          </div>

          {!isCollapsed && (
            <div className="min-w-0">
              <p className="text-[13px] font-bold text-white leading-tight truncate">
                NetraMitra
              </p>
              <p className="text-[10px] text-[#7A96AE] leading-tight truncate">
                Retinal Screening
              </p>
            </div>
          )}
        </div>

        {/* ── Primary nav ──────────────────────────────────────────────────── */}
        <nav
          className="flex-1 overflow-y-auto overflow-x-hidden px-2 py-3 space-y-0.5 scrollbar-hide"
          aria-label="Primary navigation"
        >
          {PRIMARY_NAV.map((item) => (
            <SidebarNavItem
              key={item.href}
              item={item}
              isActive={isActive(item.href)}
              isCollapsed={isCollapsed}
            />
          ))}
        </nav>

        {/* ── Divider ───────────────────────────────────────────────────────── */}
        <div className="mx-2 border-t border-white/10" />

        {/* ── Secondary nav ─────────────────────────────────────────────────── */}
        <nav
          className="px-2 py-3 space-y-0.5"
          aria-label="Secondary navigation"
        >
          {SECONDARY_NAV.map((item) => (
            <SidebarNavItem
              key={item.href}
              item={item}
              isActive={isActive(item.href)}
              isCollapsed={isCollapsed}
            />
          ))}
        </nav>

        {/* ── Collapse toggle ────────────────────────────────────────────────── */}
        <div className="px-2 pb-4">
          <button
            onClick={() => setIsCollapsed((c) => !c)}
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!isCollapsed}
            className={[
              'w-full flex items-center gap-2 px-3 py-2 rounded-[8px]',
              'text-[#7A96AE] text-xs font-medium',
              'hover:bg-white/[0.06] hover:text-white',
              'transition-colors duration-150',
              'focus-visible:outline-2 focus-visible:outline-[#0F766E] focus-visible:outline-offset-1',
              isCollapsed ? 'justify-center' : '',
            ].filter(Boolean).join(' ')}
          >
            {isCollapsed ? (
              <ChevronRight size={16} aria-hidden />
            ) : (
              <>
                <ChevronLeft size={16} aria-hidden />
                <span>Collapse</span>
              </>
            )}
          </button>
        </div>
      </aside>
    </>
  );
};
