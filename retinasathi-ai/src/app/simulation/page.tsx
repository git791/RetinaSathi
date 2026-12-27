'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import { Network, AlertTriangle } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card } from '@/components/ui/Card';
import { use3DCapability } from '@/components/three/use3DCapability';

const DistrictNetworkCanvas = dynamic(
  () => import('@/components/three/DistrictNetworkCanvas'),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full flex items-center justify-center text-[#9FB3BD] text-sm">
        Loading 3D district network…
      </div>
    ),
  }
);

export default function SimulationPage() {
  const { canRender3D } = use3DCapability();
  const [annualPatients, setAnnualPatients] = useState(100000);
  const [phcCount, setPhcCount] = useState(16);
  const [ophthalmologists, setOphthalmologists] = useState(4);
  const [bandwidthMbps, setBandwidthMbps] = useState(5);

  const dailyScans = Math.round(annualPatients / 300);
  const referableDaily = Math.round(dailyScans * 0.18);
  const reviewsPerDoctorPerDay = Math.round(referableDaily / Math.max(ophthalmologists, 1));
  const reviewMinutesPerDay = Math.round((reviewsPerDoctorPerDay * 30) / 60);

  return (
    <AppShell breadcrumbs={[{ label: 'Overview', href: '/dashboard' }, { label: 'Simulation' }]}>
      <PageHeader
        title="District Resource Simulation"
        subtitle="Illustrative telemedicine capacity planner — simulated parameters, not live Simulink telemetry"
      />

      <div className="mb-4 p-3 rounded-[10px] bg-[#FFF3CC] border border-[#F3D27A] text-[#735200] text-xs sm:text-sm flex items-center gap-2">
        <AlertTriangle size={16} className="shrink-0" aria-hidden />
        <span>
          <strong>Simulated data:</strong> This interactive model estimates daily triage load from user-chosen assumptions and is not connected to a live Simulink engine.
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card padding="md" className="lg:col-span-5 space-y-5">
          <h2 className="font-heading text-base font-bold text-[#10212B]">
            District Parameters
          </h2>

          <div className="space-y-4">
            <div>
              <label htmlFor="sim-patients" className="flex justify-between text-sm font-medium text-[#10212B]">
                <span>Annual Patients</span>
                <span className="font-mono-score text-[#0B6E6E]">{annualPatients.toLocaleString()}</span>
              </label>
              <input
                id="sim-patients"
                type="range"
                min={20000}
                max={200000}
                step={10000}
                value={annualPatients}
                onChange={(e) => setAnnualPatients(Number(e.target.value))}
                className="w-full accent-[#0B6E6E] mt-1"
              />
            </div>

            <div>
              <label htmlFor="sim-phcs" className="flex justify-between text-sm font-medium text-[#10212B]">
                <span>Rural Health Centres (PHCs)</span>
                <span className="font-mono-score text-[#0B6E6E]">{phcCount}</span>
              </label>
              <input
                id="sim-phcs"
                type="range"
                min={4}
                max={32}
                step={2}
                value={phcCount}
                onChange={(e) => setPhcCount(Number(e.target.value))}
                className="w-full accent-[#0B6E6E] mt-1"
              />
            </div>

            <div>
              <label htmlFor="sim-docs" className="flex justify-between text-sm font-medium text-[#10212B]">
                <span>Ophthalmologists at Hub</span>
                <span className="font-mono-score text-[#0B6E6E]">{ophthalmologists}</span>
              </label>
              <input
                id="sim-docs"
                type="range"
                min={1}
                max={12}
                step={1}
                value={ophthalmologists}
                onChange={(e) => setOphthalmologists(Number(e.target.value))}
                className="w-full accent-[#0B6E6E] mt-1"
              />
            </div>

            <div>
              <label htmlFor="sim-bw" className="flex justify-between text-sm font-medium text-[#10212B]">
                <span>Avg Rural Bandwidth (Mbps)</span>
                <span className="font-mono-score text-[#0B6E6E]">{bandwidthMbps} Mbps</span>
              </label>
              <input
                id="sim-bw"
                type="range"
                min={1}
                max={20}
                step={1}
                value={bandwidthMbps}
                onChange={(e) => setBandwidthMbps(Number(e.target.value))}
                className="w-full accent-[#0B6E6E] mt-1"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#D9E2EC]">
            <div className="p-3 rounded-[8px] bg-[#F6F8F7]">
              <p className="text-xs text-[#4A5C66]">Daily Scans (300d/yr)</p>
              <p className="font-mono-score text-lg font-bold text-[#10212B]">{dailyScans}</p>
            </div>
            <div className="p-3 rounded-[8px] bg-[#F6F8F7]">
              <p className="text-xs text-[#4A5C66]">Est. Referable (~18%)</p>
              <p className="font-mono-score text-lg font-bold text-[#9A3F0B]">{referableDaily}/day</p>
            </div>
            <div className="p-3 rounded-[8px] bg-[#F6F8F7]">
              <p className="text-xs text-[#4A5C66]">Cases / Specialist</p>
              <p className="font-mono-score text-lg font-bold text-[#10212B]">{reviewsPerDoctorPerDay}/day</p>
            </div>
            <div className="p-3 rounded-[8px] bg-[#F6F8F7]">
              <p className="text-xs text-[#4A5C66]">Review Time (@30s)</p>
              <p className="font-mono-score text-lg font-bold text-[#0B6E6E]">{reviewMinutesPerDay} min/day</p>
            </div>
          </div>
        </Card>

        <Card padding="none" className="lg:col-span-7 overflow-hidden bg-[#07131C] border-[#1A4060]">
          <div className="h-[420px] relative">
            {canRender3D ? (
              <DistrictNetworkCanvas phcCount={phcCount} bandwidthMbps={bandwidthMbps} />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center text-[#EAF2F4]">
                <Network size={48} className="text-[#4FD1C5] mb-3" aria-hidden />
                <p className="font-heading font-semibold">
                  {phcCount} Rural PHCs → {ophthalmologists} District Specialists
                </p>
                <p className="text-xs text-[#9FB3BD] mt-1">
                  Static network summary (3D disabled for reduced motion, data saver, or WebGL fallback).
                </p>
              </div>
            )}
            <div className="absolute bottom-3 left-3 right-3 px-3 py-1.5 rounded bg-[#07131C]/85 border border-white/10 text-[11px] text-[#9FB3BD] flex justify-between">
              <span>Teal cubes: Rural PHCs ({phcCount}) · Amber hub: District Hospital</span>
              <span>Simulated</span>
            </div>
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
