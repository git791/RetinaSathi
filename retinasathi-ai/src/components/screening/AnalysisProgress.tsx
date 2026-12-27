'use client';
/**
 * AnalysisProgress — NetraMitra Screening Component
 *
 * AI analysis processing screen shown during the ANALYZING state.
 * Named pipeline stages — no fake numerical progress.
 * Subtle and professional; no neon effects or flashy animations.
 */
import React, { useEffect, useState } from 'react';
import { Eye } from 'lucide-react';
import { ProgressStages } from '@/components/ui/ProgressStages';
import type { Stage } from '@/components/ui/ProgressStages';

const PIPELINE_STAGES = [
  { id: 'prepare', label: 'Preparing image' },
  { id: 'classify', label: 'Running AI screening' },
  { id: 'explain', label: 'Generating model explanation' },
  { id: 'result', label: 'Preparing result' },
] as const;

const STAGE_DELAYS = [0, 800, 1600, 2400]; // ms from start when each stage becomes active

interface AnalysisProgressProps {
  /** Whether analysis is still running (false = all complete) */
  isRunning: boolean;
}

export const AnalysisProgress: React.FC<AnalysisProgressProps> = ({ isRunning }) => {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (!isRunning) {
      setActiveIndex(PIPELINE_STAGES.length); // mark all complete
      return;
    }
    setActiveIndex(0);
    const timers = STAGE_DELAYS.map((delay, i) =>
      setTimeout(() => setActiveIndex(i), delay)
    );
    return () => timers.forEach(clearTimeout);
  }, [isRunning]);

  const stages: Stage[] = PIPELINE_STAGES.map((s, i) => ({
    id: s.id,
    label: s.label,
    status:
      i < activeIndex
        ? 'complete'
        : i === activeIndex && isRunning
        ? 'active'
        : !isRunning
        ? 'complete'
        : 'pending',
  }));

  return (
    <div
      className="flex flex-col items-center py-12 px-8 text-center"
      role="status"
      aria-live="polite"
      aria-label="AI screening analysis in progress"
    >
      {/* Animated icon */}
      <div className="relative mb-8">
        <div className="w-16 h-16 rounded-full bg-[#CCFBF1] flex items-center justify-center">
          <Eye size={28} className="text-[#0F766E]" aria-hidden />
        </div>
        {isRunning && (
          <>
            <div className="absolute inset-0 rounded-full border-2 border-[#0F766E]/30 animate-ping" aria-hidden />
            <div className="absolute inset-[-6px] rounded-full border border-[#0F766E]/15 animate-ping [animation-delay:400ms]" aria-hidden />
          </>
        )}
      </div>

      <h2 className="text-xl font-bold text-[#102A43] mb-2">
        Analyzing retinal image
      </h2>
      <p className="text-sm text-[#52606D] font-clinical max-w-xs mb-8 leading-relaxed">
        Evaluating retinal features for diabetic retinopathy screening.
      </p>

      {/* Pipeline stages */}
      <div className="w-full max-w-xs text-left">
        <ProgressStages stages={stages} />
      </div>

      <p className="mt-8 text-xs text-[#7B8794] font-clinical">
        This is an AI-assisted screening tool. Results require clinical review.
      </p>
    </div>
  );
};
