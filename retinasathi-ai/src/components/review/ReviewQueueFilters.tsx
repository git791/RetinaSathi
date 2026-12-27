'use client';
/**
 * ReviewQueueFilters — NetraMitra Review Component
 *
 * Filter bar for the review queue: status tabs + referral filter + search.
 * Kept intentionally simple — not an enterprise data-management system.
 */
import React from 'react';
import { Search, X } from 'lucide-react';
import type { ReviewQueueFilters } from '@/types/review';

interface ReviewQueueFiltersProps {
  filters: ReviewQueueFilters;
  onChange: (filters: ReviewQueueFilters) => void;
}

const STATUS_TABS: { value: ReviewQueueFilters['status']; label: string }[] = [
  { value: 'ALL', label: 'All Cases' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'IN_REVIEW', label: 'In Review' },
  { value: 'COMPLETED', label: 'Reviewed' },
];

const REFERRAL_OPTIONS: { value: ReviewQueueFilters['referralFilter']; label: string }[] = [
  { value: 'ALL', label: 'All Referrals' },
  { value: 'REFERABLE', label: 'Referable' },
  { value: 'NON-REFERABLE', label: 'Non-Referable' },
  { value: 'UNGRADABLE', label: 'Ungradable' },
];

const PRIORITY_OPTIONS: { value: ReviewQueueFilters['priority']; label: string }[] = [
  { value: 'ALL', label: 'All Priorities' },
  { value: 'HIGH', label: 'High Priority' },
  { value: 'NORMAL', label: 'Normal' },
];

export const ReviewQueueFiltersBar: React.FC<ReviewQueueFiltersProps> = ({
  filters,
  onChange,
}) => {
  const set = (patch: Partial<ReviewQueueFilters>) => onChange({ ...filters, ...patch });

  return (
    <div className="space-y-3">
      {/* Status tabs */}
      <div
        className="flex gap-1 p-1 bg-[#F7FAFC] rounded-[10px] border border-[#D9E2EC] w-fit"
        role="tablist"
        aria-label="Filter by review status"
      >
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.value}
            role="tab"
            aria-selected={filters.status === tab.value}
            onClick={() => set({ status: tab.value })}
            className={[
              'px-3 py-1.5 text-xs font-semibold rounded-[7px] transition-colors duration-150 whitespace-nowrap',
              'focus-visible:outline-2 focus-visible:outline-[#0F766E] focus-visible:outline-offset-1',
              filters.status === tab.value
                ? 'bg-white text-[#0F766E] shadow-sm border border-[#D9E2EC]'
                : 'text-[#52606D] hover:text-[#102A43]',
            ].filter(Boolean).join(' ')}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Second row: referral + priority + search */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Referral filter */}
        <select
          value={filters.referralFilter ?? 'ALL'}
          onChange={(e) => set({ referralFilter: e.target.value as ReviewQueueFilters['referralFilter'] })}
          aria-label="Filter by referral status"
          className="h-9 px-3 text-xs font-medium rounded-[8px] border border-[#D9E2EC] bg-white text-[#102A43] focus:outline-none focus:ring-2 focus:ring-[#0F766E] focus:border-[#0F766E]"
        >
          {REFERRAL_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>

        {/* Priority filter */}
        <select
          value={filters.priority ?? 'ALL'}
          onChange={(e) => set({ priority: e.target.value as ReviewQueueFilters['priority'] })}
          aria-label="Filter by priority"
          className="h-9 px-3 text-xs font-medium rounded-[8px] border border-[#D9E2EC] bg-white text-[#102A43] focus:outline-none focus:ring-2 focus:ring-[#0F766E] focus:border-[#0F766E]"
        >
          {PRIORITY_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>

        {/* Search */}
        <div className="relative flex-1 min-w-[180px] max-w-xs">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#7B8794]"
            aria-hidden
          />
          <input
            type="search"
            value={filters.query ?? ''}
            onChange={(e) => set({ query: e.target.value })}
            placeholder="Search ID or patient…"
            aria-label="Search by screening ID or patient ID"
            className="w-full h-9 pl-8 pr-8 text-xs rounded-[8px] border border-[#D9E2EC] bg-white text-[#102A43] placeholder:text-[#7B8794] focus:outline-none focus:ring-2 focus:ring-[#0F766E] focus:border-[#0F766E]"
          />
          {filters.query && (
            <button
              onClick={() => set({ query: '' })}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-[#7B8794] hover:text-[#102A43]"
              aria-label="Clear search"
            >
              <X size={13} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
