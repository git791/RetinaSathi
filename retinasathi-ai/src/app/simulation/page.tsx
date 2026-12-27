import React from 'react';
import { Network } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/layout/PageHeader';
import { EmptyState } from '@/components/ui/EmptyState';

export default function SimulationPage() {
  return (
    <AppShell breadcrumbs={[{ label: 'Overview', href: '/dashboard' }, { label: 'Simulation' }]}>
      <PageHeader
        title="Resource Simulation"
        subtitle="Model rural screening network capacity — patients/year, bandwidth, throughput"
      />
      <div className="bg-white rounded-[12px] border border-[#D9E2EC]">
        <EmptyState
          icon={<Network size={24} />}
          title="Resource Simulation — Coming Soon"
          description="The Simulink-integrated district resource simulation (100,000+ patients/year capacity modelling) will be available in a future milestone."
        />
      </div>
    </AppShell>
  );
}
