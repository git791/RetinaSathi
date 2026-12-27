/**
 * ProgressStages — NetraMitra UI Component
 *
 * Staged workflow progress display for AI analysis.
 * No fake percentages — shows named pipeline stages only.
 */
import React from 'react';
import { CheckCircle, Circle, Loader2 } from 'lucide-react';

export type StageStatus = 'pending' | 'active' | 'complete';

export interface Stage {
  id: string;
  label: string;
  status: StageStatus;
}

interface ProgressStagesProps {
  stages: Stage[];
  className?: string;
}

export const ProgressStages: React.FC<ProgressStagesProps> = ({ stages, className = '' }) => (
  <ol
    className={['space-y-3', className].filter(Boolean).join(' ')}
    aria-label="Processing stages"
  >
    {stages.map((stage, i) => (
      <li
        key={stage.id}
        className="flex items-center gap-3"
        aria-current={stage.status === 'active' ? 'step' : undefined}
      >
        {/* Connector line above (except first) */}
        <div className="flex flex-col items-center self-stretch">
          {i > 0 && <div className="w-px flex-1 bg-[#D9E2EC] mb-1" aria-hidden />}
          <span aria-hidden className="shrink-0">
            {stage.status === 'complete' ? (
              <CheckCircle size={20} className="text-[#15803D]" />
            ) : stage.status === 'active' ? (
              <Loader2 size={20} className="text-[#0F766E] animate-spin" />
            ) : (
              <Circle size={20} className="text-[#D9E2EC]" />
            )}
          </span>
          {i < stages.length - 1 && <div className="w-px flex-1 bg-[#D9E2EC] mt-1" aria-hidden />}
        </div>

        <span
          className={[
            'text-sm py-1',
            stage.status === 'complete'
              ? 'text-[#15803D] font-medium'
              : stage.status === 'active'
              ? 'text-[#0F766E] font-semibold'
              : 'text-[#7B8794]',
          ].filter(Boolean).join(' ')}
        >
          {stage.label}
          {stage.status === 'active' && (
            <span className="sr-only"> — in progress</span>
          )}
          {stage.status === 'complete' && (
            <span className="sr-only"> — complete</span>
          )}
        </span>
      </li>
    ))}
  </ol>
);
