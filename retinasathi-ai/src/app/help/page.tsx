import React from 'react';
import { HelpCircle, Users, Eye, BookOpen, ShieldCheck, Award, ExternalLink, Cpu } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { PageHeader } from '@/components/layout/PageHeader';

const TEAM_MEMBERS = [
  'BiBi Sufiya Shariff',
  'Mohammed Ayaan Adil Ahmed',
  'Likhitha Devan M',
  'Mohith B S',
  'Sinchana K A',
  'Thilak D G',
];

const DATASETS = [
  { name: 'APTOS 2019 Blindness Detection', link: 'https://www.kaggle.com/c/aptos2019-blindness-detection' },
  { name: 'IDRiD (Indian DR Image Dataset)', link: 'https://ieeedataport.org/open-access/indian-diabetic-retinopathy-image-dataset-idrid' },
  { name: 'DRIVE (Vessel Extraction)', link: 'https://drive.grand-challenge.org/' },
  { name: 'Messidor-2', link: 'https://www.adcis.net/en/third-party/messidor2/' },
];

export default function HelpPage() {
  return (
    <AppShell breadcrumbs={[{ label: 'Overview', href: '/dashboard' }, { label: 'Help' }]}>
      <PageHeader title="Help & Information" subtitle="Guidance, Problem Statement 26038, and system details for NetraMitra" />
      
      <div className="space-y-6">
        {/* SIH Banner */}
        <div className="bg-gradient-to-r from-[#0F766E] to-[#102A43] rounded-[12px] p-6 text-white shadow-sm flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 text-teal-200 text-xs font-semibold uppercase tracking-wider mb-1">
              <Award size={16} />
              <span>Smart India Hackathon (SIH) 2026 — Problem Statement ID: 26038</span>
            </div>
            <h2 className="text-xl font-bold">Explainable AI for Diabetic Retinopathy Screening in Rural India</h2>
            <p className="text-xs text-teal-100/80 mt-1 max-w-3xl">
              Sponsored by <strong>MathWorks</strong> | MedTech / BioTech / HealthTech. High-performance MATLAB deep learning pipeline with &gt;90% sensitivity and &gt;85% specificity for referable DR.
            </p>
          </div>
        </div>

        {/* Project Team Card */}
        <div className="bg-white rounded-[12px] border border-[#D9E2EC] p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-[8px] bg-[#0F766E]/10 text-[#0F766E] flex items-center justify-center">
              <Users size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#102A43]">Project Team & Contributors</h2>
              <p className="text-xs text-[#627D98]">Creators and developers of NetraMitra</p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {TEAM_MEMBERS.map((member, index) => (
              <div
                key={index}
                className="flex items-center gap-3 p-4 rounded-[10px] bg-[#F8FAFC] border border-[#E4E7EB] hover:border-[#0F766E]/30 transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-[#0F766E] text-white flex items-center justify-center font-bold text-xs shrink-0">
                  {member.charAt(0)}
                </div>
                <span className="font-semibold text-sm text-[#102A43] truncate">{member}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Technical Features & Datasets */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-[12px] border border-[#D9E2EC] p-6 shadow-sm space-y-3">
            <div className="flex items-center gap-2 text-[#0F766E] font-bold text-sm">
              <Cpu size={18} />
              <span>MATLAB & System Toolsets</span>
            </div>
            <p className="text-sm text-[#486581] leading-relaxed">
              Image Processing, Computer Vision, Deep Learning, Medical Imaging, Simulink discrete-event workflow simulation, and Statistics & Machine Learning toolboxes.
            </p>
          </div>

          <div className="bg-white rounded-[12px] border border-[#D9E2EC] p-6 shadow-sm space-y-3">
            <div className="flex items-center gap-2 text-[#0F766E] font-bold text-sm">
              <BookOpen size={18} />
              <span>Validated Datasets</span>
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              {DATASETS.map((ds, idx) => (
                <a
                  key={idx}
                  href={ds.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] bg-[#F0F4F8] text-[#102A43] hover:bg-[#0F766E] hover:text-white text-xs font-medium transition-colors"
                >
                  <span>{ds.name}</span>
                  <ExternalLink size={12} />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* License & Credits */}
        <div className="bg-white rounded-[12px] border border-[#D9E2EC] p-6 shadow-sm space-y-2">
          <h3 className="text-sm font-bold text-[#102A43]">License & Credits</h3>
          <p className="text-xs text-[#627D98] leading-relaxed">
            Licensed under the MIT License. Developed for Smart India Hackathon 2026 under MathWorks Problem Statement 26038.
          </p>
        </div>
      </div>
    </AppShell>
  );
}
