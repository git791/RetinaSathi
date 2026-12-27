import React from 'react';
import { History } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/layout/PageHeader';
import { EmptyState } from '@/components/ui/EmptyState';

export default function HistoryPage() {
  return (
    <AppShell breadcrumbs={[{ label: 'Overview', href: '/dashboard' }, { label: 'History' }]}>
      <PageHeader title="Screening History" subtitle="All past screening records" />
      <div className="bg-white rounded-[12px] border border-[#D9E2EC]">
        <EmptyState
          icon={<History size={24} />}
          title="Screening History — Coming Soon"
          description="The complete screening history with filtering and search will be available in a future milestone."
        />
      </div>
    </AppShell>
  );
}
