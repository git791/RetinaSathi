/**
 * AuditTrail — NetraMitra Review Component
 *
 * Compact audit event timeline for a review case.
 * Shows created → screened → reviewed events with timestamps.
 */
import React from 'react';
import { Monitor, User, Cpu } from 'lucide-react';
import type { ReviewEvent } from '@/types/review';

interface AuditTrailProps {
  events: ReviewEvent[];
}

const actorIcon: Record<ReviewEvent['actorType'], React.ElementType> = {
  SYSTEM: Cpu,
  CLINICIAN: User,
  OPERATOR: Monitor,
};

const actorColor: Record<ReviewEvent['actorType'], string> = {
  SYSTEM: '#0369A1',
  CLINICIAN: '#0F766E',
  OPERATOR: '#52606D',
};

function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return new Date(iso).toLocaleDateString();
}

export const AuditTrail: React.FC<AuditTrailProps> = ({ events }) => (
  <section aria-label="Review audit trail">
    <h3 className="text-sm font-semibold text-[#102A43] mb-3">Review History</h3>
    <ol className="relative space-y-0" aria-label="Timeline of events">
      {events.map((evt, i) => {
        const Icon = actorIcon[evt.actorType];
        const color = actorColor[evt.actorType];
        const isLast = i === events.length - 1;
        return (
          <li key={evt.id} className="flex gap-3 relative">
            {/* Timeline line */}
            {!isLast && (
              <div
                className="absolute left-[15px] top-[28px] bottom-0 w-px bg-[#D9E2EC]"
                aria-hidden
              />
            )}

            {/* Icon */}
            <div
              className="shrink-0 w-8 h-8 rounded-full flex items-center justify-center border-2 border-white shadow-sm bg-white z-10"
              style={{ outline: `2px solid ${color}20` }}
              aria-hidden
            >
              <Icon size={14} style={{ color }} />
            </div>

            {/* Content */}
            <div className="pb-4 min-w-0 flex-1">
              <p className="text-xs font-semibold text-[#102A43] leading-tight">{evt.event}</p>
              <div className="flex items-center gap-2 mt-0.5">
                {evt.actor && (
                  <span className="text-xs font-medium" style={{ color }}>
                    {evt.actor}
                  </span>
                )}
                {!evt.actor && (
                  <span className="text-xs font-medium" style={{ color }}>
                    {evt.actorType === 'SYSTEM' ? 'System' : evt.actorType}
                  </span>
                )}
                <span className="text-[11px] text-[#7B8794]">
                  ·{' '}
                  <time dateTime={evt.timestamp} title={new Date(evt.timestamp).toLocaleString()}>
                    {relativeTime(evt.timestamp)}
                  </time>
                </span>
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  </section>
);
