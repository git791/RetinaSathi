'use client';
/**
 * PatientForm — NetraMitra Screening Component
 *
 * Controlled patient information form.
 * Validation is surfaced inline. Parent decides when to proceed.
 * Does NOT submit — calls onValidChange() with current values.
 */
import React from 'react';
import type { PatientFormData } from '@/types/screening';

interface PatientFormProps {
  values: PatientFormData;
  onChange: (values: PatientFormData) => void;
  /** Show validation errors (triggered when user attempts to proceed) */
  showErrors?: boolean;
  disabled?: boolean;
}

interface FieldProps {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
}

const Field: React.FC<FieldProps> = ({ id, label, required, error, children }) => (
  <div>
    <label
      htmlFor={id}
      className="block text-sm font-medium text-[#102A43] mb-1.5"
    >
      {label}
      {required && (
        <span className="text-[#B91C1C] ml-0.5" aria-label="required">
          *
        </span>
      )}
    </label>
    {children}
    {error && (
      <p className="mt-1 text-xs text-[#B91C1C] flex items-center gap-1" role="alert" id={`${id}-error`}>
        {error}
      </p>
    )}
  </div>
);

const inputClass = (hasError: boolean, disabled: boolean) =>
  [
    'w-full h-10 px-3 text-sm rounded-[8px] border',
    'bg-white text-[#102A43] placeholder:text-[#7B8794]',
    'transition-colors duration-150',
    'focus:outline-none focus:ring-2 focus:ring-[#0F766E] focus:ring-offset-0 focus:border-[#0F766E]',
    hasError ? 'border-[#B91C1C] bg-[#FFF8F8]' : 'border-[#D9E2EC] hover:border-[#B8C5D0]',
    disabled ? 'opacity-60 cursor-not-allowed bg-[#F7FAFC]' : '',
  ]
    .filter(Boolean)
    .join(' ');

export const PatientForm: React.FC<PatientFormProps> = ({
  values,
  onChange,
  showErrors = false,
  disabled = false,
}) => {
  const set = (field: keyof PatientFormData) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => onChange({ ...values, [field]: e.target.value });

  const errors = {
    patientId: showErrors && !values.patientId.trim() ? 'Patient ID is required.' : '',
    eye: showErrors && !values.eye ? 'Please select which eye is being screened.' : '',
  };

  return (
    <fieldset className="space-y-4" disabled={disabled}>
      <legend className="text-sm font-semibold text-[#52606D] uppercase tracking-wide mb-3">
        Patient Information
      </legend>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Patient ID */}
        <Field id="patientId" label="Patient ID" required error={errors.patientId}>
          <input
            id="patientId"
            type="text"
            value={values.patientId}
            onChange={set('patientId')}
            placeholder="e.g. PT-10047"
            autoComplete="off"
            aria-required="true"
            aria-invalid={!!errors.patientId}
            aria-describedby={errors.patientId ? 'patientId-error' : undefined}
            className={inputClass(!!errors.patientId, disabled)}
          />
        </Field>

        {/* Patient Name */}
        <Field id="patientName" label="Patient Name">
          <input
            id="patientName"
            type="text"
            value={values.patientName}
            onChange={set('patientName')}
            placeholder="Full name (optional)"
            autoComplete="off"
            className={inputClass(false, disabled)}
          />
        </Field>

        {/* Age */}
        <Field id="age" label="Age">
          <input
            id="age"
            type="number"
            min={1}
            max={120}
            value={values.age}
            onChange={set('age')}
            placeholder="Years (optional)"
            className={inputClass(false, disabled)}
          />
        </Field>

        {/* Sex */}
        <Field id="sex" label="Sex">
          <select
            id="sex"
            value={values.sex}
            onChange={set('sex')}
            className={inputClass(false, disabled)}
          >
            <option value="">Select (optional)</option>
            <option value="M">Male</option>
            <option value="F">Female</option>
            <option value="Other">Other</option>
          </select>
        </Field>

        {/* Eye — required */}
        <Field id="eye" label="Eye" required error={errors.eye}>
          <div className="flex gap-3" role="group" aria-label="Select eye">
            {(['RIGHT', 'LEFT'] as const).map((eye) => (
              <button
                key={eye}
                type="button"
                onClick={() => onChange({ ...values, eye })}
                disabled={disabled}
                aria-pressed={values.eye === eye}
                className={[
                  'flex-1 h-10 text-sm font-medium rounded-[8px] border transition-colors duration-150',
                  'focus-visible:outline-2 focus-visible:outline-[#0F766E] focus-visible:outline-offset-2',
                  values.eye === eye
                    ? 'bg-[#0F766E] text-white border-[#0F766E]'
                    : errors.eye
                    ? 'border-[#B91C1C] text-[#102A43] hover:border-[#0F766E] hover:bg-[#CCFBF1]/20'
                    : 'border-[#D9E2EC] text-[#102A43] hover:border-[#0F766E] hover:bg-[#CCFBF1]/20',
                  disabled ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer',
                ].filter(Boolean).join(' ')}
              >
                {eye === 'RIGHT' ? 'Right Eye' : 'Left Eye'}
              </button>
            ))}
          </div>
          {errors.eye && (
            <p className="mt-1 text-xs text-[#B91C1C]" role="alert">{errors.eye}</p>
          )}
        </Field>
      </div>

      {/* Notes */}
      <Field id="notes" label="Clinical Notes">
        <textarea
          id="notes"
          value={values.notes}
          onChange={set('notes')}
          rows={2}
          placeholder="Optional — any relevant clinical context"
          className={[inputClass(false, disabled), 'h-auto py-2 resize-none'].join(' ')}
        />
      </Field>
    </fieldset>
  );
};

/** Validate PatientFormData — returns field-keyed errors */
export function validatePatientForm(data: PatientFormData): Partial<Record<keyof PatientFormData, string>> {
  const errors: Partial<Record<keyof PatientFormData, string>> = {};
  if (!data.patientId.trim()) errors.patientId = 'Patient ID is required.';
  if (!data.eye) errors.eye = 'Please select which eye is being screened.';
  return errors;
}

export function isPatientFormValid(data: PatientFormData): boolean {
  return Object.keys(validatePatientForm(data)).length === 0;
}
