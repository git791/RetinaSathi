'use client';
/**
 * ClinicalReviewForm — NetraMitra Review Component
 *
 * The review decision form for a clinician.
 *
 * Clinical language rules:
 *   - "Agree with AI screening result" NOT "Confirm diagnosis"
 *   - "Clinician-assigned grade" NOT "Correct grade"
 *   - "Override AI" is clearly distinguished from the AI prediction
 *   - Override requires both clinician grade and review notes (for audit)
 *
 * Spec §8-10.
 */
import React from 'react';
import { AlertTriangle } from 'lucide-react';
import type { ClinicalDecision, ClinicianGrade } from '@/types/review';
import { CLINICAL_DECISION_LABELS, CLINICIAN_GRADE_OPTIONS } from '@/types/review';

export interface ReviewFormState {
  clinicalDecision: ClinicalDecision | '';
  clinicianGrade: ClinicianGrade | '';
  reviewNotes: string;
  reviewer: string;
}

export const EMPTY_REVIEW_FORM: ReviewFormState = {
  clinicalDecision: '',
  clinicianGrade: '',
  reviewNotes: '',
  reviewer: 'Dr. Sharma', // Pre-filled from session in real app
};

interface ClinicalReviewFormProps {
  values: ReviewFormState;
  onChange: (values: ReviewFormState) => void;
  showErrors: boolean;
  disabled?: boolean;
  isUngradable?: boolean;
}

const inputClass = (hasError: boolean) =>
  [
    'w-full px-3 py-2 text-sm rounded-[8px] border bg-white text-[#102A43]',
    'focus:outline-none focus:ring-2 focus:ring-[#0F766E] focus:border-[#0F766E]',
    hasError ? 'border-[#B91C1C]' : 'border-[#D9E2EC]',
  ].join(' ');

export const ClinicalReviewForm: React.FC<ClinicalReviewFormProps> = ({
  values,
  onChange,
  showErrors,
  disabled = false,
  isUngradable = false,
}) => {
  const set = (patch: Partial<ReviewFormState>) => onChange({ ...values, ...patch });

  const isOverride = values.clinicalDecision === 'OVERRIDE_AI';

  // Validation
  const errors = {
    clinicalDecision: showErrors && !values.clinicalDecision ? 'Please select a clinical decision.' : '',
    clinicianGrade: showErrors && isOverride && !values.clinicianGrade ? 'Clinician-assigned grade is required when overriding the AI result.' : '',
    reviewNotes: showErrors && isOverride && !values.reviewNotes.trim() ? 'Reviewer notes are required when overriding the AI result.' : '',
    reviewer: showErrors && !values.reviewer.trim() ? 'Reviewer name is required.' : '',
  };

  // Filter decisions for ungradable cases
  const availableDecisions = isUngradable
    ? (['UNABLE_TO_GRADE', 'REFER_FURTHER'] as ClinicalDecision[])
    : (['AGREE_WITH_AI', 'OVERRIDE_AI', 'UNABLE_TO_GRADE', 'REFER_FURTHER'] as ClinicalDecision[]);

  return (
    <section aria-label="Clinical review form" className="space-y-5">
      <h3 className="text-sm font-bold text-[#102A43]">Clinical Review</h3>

      {/* Reviewer name */}
      <div>
        <label htmlFor="reviewer" className="block text-sm font-medium text-[#102A43] mb-1.5">
          Reviewer
          <span className="text-[#B91C1C] ml-0.5" aria-label="required">*</span>
        </label>
        <input
          id="reviewer"
          type="text"
          value={values.reviewer}
          onChange={(e) => set({ reviewer: e.target.value })}
          disabled={disabled}
          aria-required="true"
          aria-invalid={!!errors.reviewer}
          className={inputClass(!!errors.reviewer)}
        />
        {errors.reviewer && (
          <p className="mt-1 text-xs text-[#B91C1C]" role="alert">{errors.reviewer}</p>
        )}
      </div>

      {/* Clinical decision — radio group */}
      <fieldset disabled={disabled}>
        <legend className="block text-sm font-medium text-[#102A43] mb-2">
          Clinical Decision
          <span className="text-[#B91C1C] ml-0.5" aria-label="required">*</span>
        </legend>

        <div className="space-y-2" role="radiogroup" aria-label="Clinical decision options">
          {availableDecisions.map((decision) => {
            const isSelected = values.clinicalDecision === decision;
            return (
              <label
                key={decision}
                className={[
                  'flex items-start gap-3 p-3 rounded-[8px] border cursor-pointer transition-colors',
                  'focus-within:ring-2 focus-within:ring-[#0F766E] focus-within:ring-offset-1',
                  isSelected
                    ? 'border-[#0F766E] bg-[#CCFBF1]/30'
                    : errors.clinicalDecision
                    ? 'border-[#B91C1C] hover:border-[#0F766E]'
                    : 'border-[#D9E2EC] hover:border-[#0F766E] hover:bg-[#F7FAFC]',
                  disabled ? 'opacity-60 cursor-not-allowed' : '',
                ].filter(Boolean).join(' ')}
              >
                <input
                  type="radio"
                  name="clinicalDecision"
                  value={decision}
                  checked={isSelected}
                  onChange={() => set({ clinicalDecision: decision, clinicianGrade: decision !== 'OVERRIDE_AI' ? '' : values.clinicianGrade })}
                  className="mt-0.5 accent-[#0F766E]"
                  aria-describedby={`decision-desc-${decision}`}
                />
                <div>
                  <span className="text-sm font-medium text-[#102A43]">
                    {CLINICAL_DECISION_LABELS[decision]}
                  </span>
                  {decision === 'OVERRIDE_AI' && (
                    <p id={`decision-desc-${decision}`} className="text-xs text-[#52606D] font-clinical mt-0.5">
                      Requires clinician-assigned grade and review notes.
                    </p>
                  )}
                </div>
              </label>
            );
          })}
        </div>

        {errors.clinicalDecision && (
          <p className="mt-1.5 text-xs text-[#B91C1C]" role="alert">{errors.clinicalDecision}</p>
        )}
      </fieldset>

      {/* Clinician-assigned grade — shown when OVERRIDE_AI selected */}
      {isOverride && (
        <div
          className="p-4 rounded-[12px] border-2 border-[#0F766E] bg-[#CCFBF1]/20 space-y-3"
          role="region"
          aria-label="Override details — required"
        >
          <div className="flex items-center gap-2">
            <AlertTriangle size={14} className="text-[#B45309]" aria-hidden />
            <p className="text-xs font-semibold text-[#B45309]">
              Override selected — clinician-assigned grade and notes required for audit trail
            </p>
          </div>

          {/* Grade select */}
          <div>
            <label htmlFor="clinicianGrade" className="block text-sm font-medium text-[#102A43] mb-1.5">
              Clinician-assigned Grade
              <span className="text-[#B91C1C] ml-0.5" aria-label="required">*</span>
            </label>
            <select
              id="clinicianGrade"
              value={values.clinicianGrade}
              onChange={(e) => set({ clinicianGrade: e.target.value as ClinicianGrade })}
              disabled={disabled}
              aria-required="true"
              aria-invalid={!!errors.clinicianGrade}
              className={inputClass(!!errors.clinicianGrade)}
            >
              <option value="">Select clinician-assigned grade…</option>
              {CLINICIAN_GRADE_OPTIONS.map((opt) => (
                <option key={String(opt.value)} value={String(opt.value)}>
                  {opt.label}
                </option>
              ))}
            </select>
            {errors.clinicianGrade && (
              <p className="mt-1 text-xs text-[#B91C1C]" role="alert">{errors.clinicianGrade}</p>
            )}
            <p className="mt-1 text-xs text-[#52606D] font-clinical">
              This is distinct from the AI-predicted grade, which remains unchanged in the record.
            </p>
          </div>
        </div>
      )}

      {/* Review notes */}
      <div>
        <label htmlFor="reviewNotes" className="block text-sm font-medium text-[#102A43] mb-1.5">
          Reviewer Notes
          {isOverride && (
            <span className="text-[#B91C1C] ml-0.5" aria-label="required">*</span>
          )}
          {!isOverride && <span className="ml-2 text-xs text-[#7B8794] font-normal">(optional)</span>}
        </label>
        <textarea
          id="reviewNotes"
          value={values.reviewNotes}
          onChange={(e) => set({ reviewNotes: e.target.value })}
          disabled={disabled}
          rows={3}
          maxLength={800}
          placeholder="Add observations or rationale for the clinical review…"
          aria-required={isOverride}
          aria-invalid={!!errors.reviewNotes}
          className={[inputClass(!!errors.reviewNotes), 'h-auto py-2 resize-none'].join(' ')}
        />
        <div className="flex justify-between mt-1">
          {errors.reviewNotes ? (
            <p className="text-xs text-[#B91C1C]" role="alert">{errors.reviewNotes}</p>
          ) : (
            <span />
          )}
          <span className="text-xs text-[#7B8794]">{values.reviewNotes.length}/800</span>
        </div>
      </div>
    </section>
  );
};

/** Validate the review form — returns true if ready to submit */
export function validateReviewForm(values: ReviewFormState): string[] {
  const errors: string[] = [];
  if (!values.clinicalDecision) errors.push('Clinical decision is required.');
  if (!values.reviewer.trim()) errors.push('Reviewer name is required.');
  if (values.clinicalDecision === 'OVERRIDE_AI') {
    if (!values.clinicianGrade) errors.push('Clinician-assigned grade is required when overriding.');
    if (!values.reviewNotes.trim()) errors.push('Review notes are required when overriding the AI result.');
  }
  return errors;
}

export function isReviewFormValid(values: ReviewFormState): boolean {
  return validateReviewForm(values).length === 0;
}
