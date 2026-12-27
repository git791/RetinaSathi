'use client';

import React, { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Eye,
  ScanLine,
  Sparkles,
  Stethoscope,
  ShieldCheck,
  AlertTriangle,
} from 'lucide-react';
import { PublicNav } from '@/components/public/PublicNav';
import { use3DCapability } from '@/components/three/use3DCapability';
import { useTranslation } from '@/components/i18n/LanguageProvider';
import { DRLevelBadge } from '@/components/ui/StatusBadge';

const EyeHeroCanvas = dynamic(() => import('@/components/three/EyeHeroCanvas'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center text-[#9FB3BD] text-sm">
      Loading 3D retinal view…
    </div>
  ),
});

const SeverityRetinaCanvas = dynamic(() => import('@/components/three/SeverityRetinaCanvas'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center text-[#9FB3BD] text-sm">
      Loading 3D retina…
    </div>
  ),
});

const HERO_STAGES = [
  { pct: 0, title: '1. Portable Capture', desc: 'Glass-like cornea view. Frontline worker captures a fundus photo in seconds.' },
  { pct: 25, title: '2. Pupil Entry', desc: 'Camera passes through the pupil to inspect illumination and field of view.' },
  { pct: 50, title: '3. Fundus Inspection', desc: 'Optic disc, fovea, and branching retinal vessels are normalized with CLAHE.' },
  { pct: 75, title: '4. Quality & Grade Gate', desc: 'Teal scan sweeps across the retina. Ungradeable photos trigger instant recapture.' },
  { pct: 100, title: '5. Attention Heatmap & Triage', desc: 'Amber Grad-CAM overlay + Gemini summary support <30s specialist validation.' },
];

const PIPELINE_STEPS = [
  { label: 'Quality', detail: 'Focus, illumination & FOV check' },
  { label: 'Enhance', detail: 'CLAHE & denoising for field cameras' },
  { label: 'Grade', detail: 'DR Levels 0–4 (MATLAB Runtime)' },
  { label: 'Grad-CAM', detail: 'Model attention visualization' },
  { label: 'Review', detail: 'Human-in-the-loop sign-off' },
];

const SEVERITY_INFO: Record<number, { title: string; summary: string }> = {
  0: { title: 'No Diabetic Retinopathy', summary: 'Healthy retinal appearance; routine annual screening recommended.' },
  1: { title: 'Mild NPDR', summary: 'Early microaneurysm-stage changes; monitor blood glucose and repeat screening.' },
  2: { title: 'Moderate NPDR (Referable)', summary: 'Referable threshold reached; specialist ophthalmologist review recommended.' },
  3: { title: 'Severe NPDR (Referable)', summary: 'Extensive vascular changes; urgent ophthalmologist evaluation required.' },
  4: { title: 'Proliferative DR (Referable)', summary: 'High risk of vision loss; immediate specialist referral required.' },
};

export default function LandingPage() {
  const { canRender3D, reducedMotion } = use3DCapability();
  const { t } = useTranslation();
  const heroContainerRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [severityLevel, setSeverityLevel] = useState<0 | 1 | 2 | 3 | 4>(2);

  useEffect(() => {
    if (reducedMotion || !heroContainerRef.current) return;
    gsap.registerPlugin(ScrollTrigger);

    const trigger = ScrollTrigger.create({
      trigger: heroContainerRef.current,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => setScrollProgress(self.progress),
    });

    return () => {
      trigger.kill();
    };
  }, [reducedMotion]);

  const activeStageIndex = Math.min(4, Math.floor(scrollProgress * 5));

  return (
    <div className="min-h-screen bg-[#07131C] text-[#EAF2F4] overflow-x-clip">
      <PublicNav />

      {/* ─── Hero: "Into the eye" ───────────────────────────────────────────── */}
      <section ref={heroContainerRef} className="relative lg:min-h-[280vh] border-b border-white/10">
        <div className="lg:sticky lg:top-16 max-w-7xl mx-auto px-4 sm:px-6 py-8 lg:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Copy */}
          <div className="lg:col-span-6 space-y-6">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/15 text-xs font-medium text-[#4FD1C5]">
              <Sparkles size={14} aria-hidden />
              {t.hero.eyebrow}
            </span>

            <h1 className="font-heading text-3xl sm:text-5xl lg:text-[54px] font-bold leading-[1.1] tracking-tight text-[#EAF2F4]">
              {t.hero.headline}
            </h1>

            <p className="text-base sm:text-lg text-[#9FB3BD] max-w-xl leading-relaxed">
              {t.hero.subheadline}
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/screening/new"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[48px] rounded-[10px] bg-[#FFA552] text-[#07131C] font-semibold text-base hover:bg-[#ffb673] transition-colors focus-visible:outline-2 focus-visible:outline-[#4FD1C5]"
              >
                <span>{t.hero.ctaDemo}</span>
                <ArrowRight size={18} aria-hidden />
              </Link>
              <Link
                href="/how-it-works"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[48px] rounded-[10px] border border-white/20 bg-white/5 text-[#EAF2F4] font-semibold text-base hover:bg-white/10 transition-colors focus-visible:outline-2 focus-visible:outline-[#4FD1C5]"
              >
                <span>{t.hero.ctaHow}</span>
              </Link>
            </div>

            {/* Stage Selector (accessible alternative to scroll) */}
            <div className="pt-4 space-y-2" role="region" aria-label="Screening story stages">
              <div className="flex flex-wrap gap-2">
                {HERO_STAGES.map((st, idx) => (
                  <button
                    key={st.pct}
                    type="button"
                    onClick={() => setScrollProgress(st.pct / 100)}
                    className={[
                      'px-3 py-1.5 rounded-[8px] text-xs font-medium border transition-colors',
                      activeStageIndex === idx
                        ? 'bg-[#4FD1C5]/20 border-[#4FD1C5] text-[#4FD1C5]'
                        : 'bg-white/5 border-white/10 text-[#9FB3BD] hover:text-white',
                    ].join(' ')}
                  >
                    {st.pct}%
                  </button>
                ))}
              </div>
              <motion.div
                key={activeStageIndex}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                className="p-4 rounded-[12px] bg-white/[0.04] border border-white/10"
              >
                <p className="font-heading text-sm font-semibold text-[#EAF2F4]">
                  {HERO_STAGES[activeStageIndex].title}
                </p>
                <p className="text-sm text-[#9FB3BD] mt-1">
                  {HERO_STAGES[activeStageIndex].desc}
                </p>
              </motion.div>
            </div>
          </div>

          {/* Right 3D / Fallback Canvas */}
          <div className="lg:col-span-6">
            <div className="relative w-full aspect-square max-w-[520px] mx-auto lg:ml-auto lg:mr-0 rounded-[20px] border border-white/15 bg-radial from-[#12304A]/60 via-[#07131C] to-[#07131C] overflow-hidden">
              {canRender3D ? (
                <EyeHeroCanvas scrollProgress={scrollProgress} />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center">
                  <div className="w-44 h-44 rounded-full border-4 border-[#4FD1C5]/60 bg-gradient-to-br from-[#FFA552]/30 via-[#8c3211]/60 to-[#07131C] flex items-center justify-center shadow-[0_0_60px_rgba(255,165,82,0.25)]">
                    <Eye size={64} className="text-[#FFA552]" aria-hidden />
                  </div>
                  <p className="mt-5 text-sm text-[#EAF2F4] font-medium">
                    {HERO_STAGES[activeStageIndex].title}
                  </p>
                  <p className="mt-1 text-xs text-[#9FB3BD] max-w-xs">
                    Static retinal preview (3D disabled for reduced motion, data saver, or WebGL fallback).
                  </p>
                </div>
              )}

              {/* 100% Illustration Overlay Card */}
              <div className="absolute bottom-4 left-4 right-4 p-3.5 rounded-[12px] bg-[#07131C]/90 border border-white/15 backdrop-blur-md flex items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-[#FFA552] font-semibold">
                    {t.hero.illustrationNote}
                  </p>
                  <p className="text-sm font-medium text-[#EAF2F4] mt-0.5">
                    Sample Output: Level 2 · Moderate DR (Referable)
                  </p>
                </div>
                <DRLevelBadge level={2} showClass={false} size="sm" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Pipeline Track ────────────────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 border-b border-white/10">
        <div className="max-w-2xl mb-10">
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#EAF2F4]">
            From portable camera to specialist sign-off
          </h2>
          <p className="text-[#9FB3BD] mt-2">
            Every scan passes through five transparent stages before reaching an ophthalmologist.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {PIPELINE_STEPS.map((step, idx) => (
            <motion.div
              key={step.label}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.3, delay: idx * 0.05 }}
              whileHover={{ y: -4 }}
              className="p-5 rounded-[14px] bg-white/[0.04] border border-white/10 hover:border-[#4FD1C5]/50 transition-colors"
            >
              <span className="font-mono-score text-xs font-semibold text-[#4FD1C5]">
                0{idx + 1}
              </span>
              <h3 className="font-heading text-lg font-semibold text-[#EAF2F4] mt-2">
                {step.label}
              </h3>
              <p className="text-sm text-[#9FB3BD] mt-1">{step.detail}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ─── Severity Explorer (0–4) ───────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 border-b border-white/10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFA552]/15 text-[#FFA552] text-xs font-semibold">
              <AlertTriangle size={13} aria-hidden />
              Educational illustration only — model does NOT segment individual lesions
            </span>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#EAF2F4]">
              Explore DR Severity Levels (0–4)
            </h2>
            <p className="text-[#9FB3BD]">
              Slide through the International Clinical DR Severity Scale to see how referable risk escalates from Level 0 to Proliferative DR.
            </p>

            <div className="space-y-3 pt-2">
              <label htmlFor="severity-slider" className="block text-sm font-medium text-[#EAF2F4]">
                Selected Grade: <span className="font-mono-score text-[#FFA552]">Level {severityLevel}</span>
              </label>
              <input
                id="severity-slider"
                type="range"
                min={0}
                max={4}
                step={1}
                value={severityLevel}
                onChange={(e) => setSeverityLevel(Number(e.target.value) as 0 | 1 | 2 | 3 | 4)}
                className="w-full accent-[#FFA552] cursor-pointer"
              />
              <div className="flex justify-between text-xs font-mono-score text-[#9FB3BD]">
                <span>0 No DR</span>
                <span>1 Mild</span>
                <span>2 Moderate</span>
                <span>3 Severe</span>
                <span>4 PDR</span>
              </div>
            </div>

            <div className="p-5 rounded-[14px] bg-white/[0.04] border border-white/10 space-y-2">
              <DRLevelBadge level={severityLevel} size="md" />
              <h3 className="font-heading text-lg font-semibold text-[#EAF2F4]">
                {SEVERITY_INFO[severityLevel].title}
              </h3>
              <p className="text-sm text-[#9FB3BD]">{SEVERITY_INFO[severityLevel].summary}</p>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="w-full aspect-square max-w-[480px] mx-auto lg:ml-auto lg:mr-0 rounded-[20px] border border-white/15 bg-[#0A1B27] overflow-hidden relative">
              {canRender3D ? (
                <SeverityRetinaCanvas level={severityLevel} />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center">
                  <div className="w-40 h-40 rounded-full bg-[#9a3412] border-4 border-[#FFA552]/50 flex items-center justify-center">
                    <span className="font-mono-score text-2xl font-bold text-[#EAF2F4]">
                      L{severityLevel}
                    </span>
                  </div>
                  <p className="mt-4 text-xs text-[#9FB3BD]">
                    Static severity illustration (Level {severityLevel})
                  </p>
                </div>
              )}
              <p className="absolute bottom-3 inset-x-3 text-center text-[11px] text-[#9FB3BD] bg-[#07131C]/80 py-1.5 px-3 rounded-md">
                Illustrative 3D retina — current MVP grades full images via MATLAB + Grad-CAM without lesion segmentation.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Built for Rural Clinics (Calm Clinic vs Cinematic Front Door) ─── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-[14px] bg-white/[0.04] border border-white/10 space-y-3">
            <ScanLine className="text-[#4FD1C5]" size={24} aria-hidden />
            <h3 className="font-heading text-lg font-semibold">Fast Field Screening</h3>
            <p className="text-sm text-[#9FB3BD]">
              Clinical routes load zero 3D bundles, keeping the screening workflow light, high-contrast, and usable on low-end Android phones.
            </p>
          </div>
          <div className="p-6 rounded-[14px] bg-white/[0.04] border border-white/10 space-y-3">
            <ShieldCheck className="text-[#FFA552]" size={24} aria-hidden />
            <h3 className="font-heading text-lg font-semibold">Guarded Explainability</h3>
            <p className="text-sm text-[#9FB3BD]">
              Gemini 2.5 Flash-Lite translates deterministic grades into plain language without altering predictions or inventing lesions.
            </p>
          </div>
          <div className="p-6 rounded-[14px] bg-white/[0.04] border border-white/10 space-y-3">
            <Stethoscope className="text-[#4FD1C5]" size={24} aria-hidden />
            <h3 className="font-heading text-lg font-semibold">Honest Clinical Status</h3>
            <p className="text-sm text-[#9FB3BD]">
              Mock mode and sample dashboards carry explicit &ldquo;Demo data&rdquo; banners so simulated outputs are never mistaken for real diagnoses.
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 pt-8 border-t border-white/10 text-xs text-[#9FB3BD]">
          <p>NetraMitra · Smart India Hackathon 2026 (PS 26038) · MIT License</p>
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="hover:text-white underline">
              Open Clinical App
            </Link>
            <Link href="/help" className="hover:text-white underline">
              Team &amp; Credits
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
