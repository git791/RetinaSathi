'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { ArrowRight, Layers } from 'lucide-react';
import { PublicNav } from '@/components/public/PublicNav';
import { use3DCapability } from '@/components/three/use3DCapability';

const ExplodedEyeCanvas = dynamic(() => import('@/components/three/ExplodedEyeCanvas'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center text-[#9FB3BD] text-sm">
      Loading exploded 3D eye…
    </div>
  ),
});

const EYE_LAYERS = [
  {
    name: '1. Cornea',
    role: 'Transparent front window. Poor focus or tear-film glare here degrades fundus sharpness.',
  },
  {
    name: '2. Iris & Lens',
    role: 'Controls pupil aperture. Small pupils or cataracts reduce illumination reaching the retina.',
  },
  {
    name: '3. Vitreous Chamber',
    role: 'Clear gel filling the eye; severe proliferative DR can bleed into this cavity.',
  },
  {
    name: '4. Retina & Fundus (AI Target)',
    role: 'Light-sensitive tissue where diabetic microvascular damage occurs. NetraMitra enhances and grades fundus photos of this layer.',
  },
  {
    name: '5. Optic Nerve',
    role: 'Exits at the optic disc—used as a key anatomical landmark during quality and FOV checks.',
  },
];

export default function HowItWorksPage() {
  const { canRender3D } = use3DCapability();
  const [separation, setSeparation] = useState(0.65);
  const [activeLayer, setActiveLayer] = useState(3);

  return (
    <div className="min-h-screen bg-[#07131C] text-[#EAF2F4]">
      <PublicNav />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-12">
        <div className="max-w-3xl space-y-4">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/15 text-xs font-medium text-[#4FD1C5]">
            <Layers size={14} aria-hidden />
            Anatomy &amp; Pipeline Architecture
          </span>
          <h1 className="font-heading text-3xl sm:text-5xl font-bold leading-tight">
            Inside the eye: what NetraMitra screens
          </h1>
          <p className="text-[#9FB3BD] text-base sm:text-lg">
            Explore the anatomical layers of the eye and see why image quality gating precedes deep learning classification.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-4">
            <div className="space-y-2">
              <label htmlFor="explode-slider" className="block text-sm font-medium text-[#EAF2F4]">
                Layer Separation: <span className="font-mono-score text-[#4FD1C5]">{Math.round(separation * 100)}%</span>
              </label>
              <input
                id="explode-slider"
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={separation}
                onChange={(e) => setSeparation(Number(e.target.value))}
                className="w-full accent-[#4FD1C5] cursor-pointer"
              />
            </div>

            <div className="space-y-2.5">
              {EYE_LAYERS.map((layer, idx) => {
                const selected = activeLayer === idx;
                return (
                  <button
                    key={layer.name}
                    type="button"
                    onClick={() => setActiveLayer(idx)}
                    className={[
                      'w-full text-left p-4 rounded-[12px] border transition-colors',
                      selected
                        ? 'bg-[#FFA552]/10 border-[#FFA552] text-[#EAF2F4]'
                        : 'bg-white/[0.03] border-white/10 text-[#9FB3BD] hover:text-white',
                    ].join(' ')}
                  >
                    <p className="font-heading font-semibold text-sm text-[#EAF2F4]">{layer.name}</p>
                    <p className="text-xs sm:text-sm mt-1 leading-relaxed">{layer.role}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="aspect-square max-w-[480px] mx-auto rounded-[20px] border border-white/15 bg-[#0A1B27] overflow-hidden relative">
              {canRender3D ? (
                <ExplodedEyeCanvas separation={separation} activeLayer={activeLayer} />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center">
                  <Layers size={56} className="text-[#FFA552]" aria-hidden />
                  <p className="mt-4 font-heading font-semibold text-[#EAF2F4]">
                    {EYE_LAYERS[activeLayer].name}
                  </p>
                  <p className="mt-2 text-xs text-[#9FB3BD] max-w-xs">
                    {EYE_LAYERS[activeLayer].role}
                  </p>
                </div>
              )}
              <p className="absolute bottom-3 inset-x-3 text-center text-[11px] text-[#9FB3BD] bg-[#07131C]/80 py-1.5 px-3 rounded-md">
                Procedural 3D anatomical diagram · Drag to rotate
              </p>
            </div>
          </div>
        </div>

        <div className="p-6 rounded-[16px] bg-white/[0.04] border border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-heading text-xl font-bold text-[#EAF2F4]">Ready to try the screening flow?</h2>
            <p className="text-sm text-[#9FB3BD] mt-1">
              Test quality gating, DR grading, and plain-language explanations in `/screening/new`.
            </p>
          </div>
          <Link
            href="/screening/new"
            className="inline-flex items-center gap-2 px-5 py-3 min-h-[48px] rounded-[10px] bg-[#FFA552] text-[#07131C] font-semibold text-sm hover:bg-[#ffb673] transition-colors shrink-0"
          >
            <span>Open Screening Demo</span>
            <ArrowRight size={16} aria-hidden />
          </Link>
        </div>
      </main>
    </div>
  );
}
