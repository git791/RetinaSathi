import React from 'react';
import { Settings } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/layout/PageHeader';
import { EmptyState } from '@/components/ui/EmptyState';

export default function SettingsPage() {
  return (
    <AppShell breadcrumbs={[{ label: 'Overview', href: '/dashboard' }, { label: 'Settings' }]}>
      <PageHeader title="Settings" subtitle="System, profile, and clinical configuration" />
      <div className="bg-white rounded-[12px] border border-[#D9E2EC]">
        <EmptyState
          icon={<Settings size={24} />}
          title="Settings — Coming Soon"
          description="Profile, role, notification preferences, model information, and screening thresholds will be configurable in a future milestone."
        />
      </div>
    </AppShell>
  );
}
