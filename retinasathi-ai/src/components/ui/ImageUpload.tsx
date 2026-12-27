'use client';
/**
 * ImageUpload — NetraMitra UI Component
 *
 * Drag-and-drop / click-to-browse retinal image upload zone.
 * Validates format (JPG, JPEG, PNG) and size (≤15 MB).
 * Shows preview with filename, dimensions, and remove action.
 */

import React, { useCallback, useRef, useState, useEffect } from 'react';
import { UploadCloud, X, ImageIcon, AlertCircle } from 'lucide-react';
import { Button } from './Button';

const ACCEPTED_TYPES = ['image/jpeg', 'image/jpg', 'image/png'];
const MAX_SIZE_MB = 15;
const MAX_SIZE_BYTES = MAX_SIZE_MB * 1024 * 1024;

interface ImageDimensions {
  width: number;
  height: number;
}

interface ImageUploadProps {
  onFileSelect: (file: File, previewUrl: string) => void;
  onRemove: () => void;
  selectedFile?: File | null;
  previewUrl?: string | null;
  disabled?: boolean;
  className?: string;
}

export const ImageUpload: React.FC<ImageUploadProps> = ({
  onFileSelect,
  onRemove,
  selectedFile,
  previewUrl,
  disabled = false,
  className = '',
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dimensions, setDimensions] = useState<ImageDimensions | null>(null);

  // Measure image dimensions when preview URL changes
  useEffect(() => {
    if (!previewUrl) return;
    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (!cancelled) {
        setDimensions({ width: img.naturalWidth, height: img.naturalHeight });
      }
    };
    img.src = previewUrl;
    return () => {
      cancelled = true;
    };
  }, [previewUrl]);

  const validate = (file: File): string | null => {
    if (!ACCEPTED_TYPES.includes(file.type)) {
      return `Unsupported format. Please upload a JPG or PNG retinal image (received: ${file.type || 'unknown'}).`;
    }
    if (file.size > MAX_SIZE_BYTES) {
      return `File is too large (${(file.size / 1024 / 1024).toFixed(1)} MB). Maximum size is ${MAX_SIZE_MB} MB.`;
    }
    return null;
  };

  const processFile = useCallback(
    (file: File) => {
      setError(null);
      const validationError = validate(file);
      if (validationError) { setError(validationError); return; }
      const url = URL.createObjectURL(file);
      onFileSelect(file, url);
    },
    [onFileSelect]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      if (disabled) return;
      const file = e.dataTransfer.files[0];
      if (file) processFile(file);
    },
    [disabled, processFile]
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
    // Reset input so same file can be re-selected after remove
    e.target.value = '';
  };

  const handleDragOver = (e: React.DragEvent) => { e.preventDefault(); if (!disabled) setIsDragging(true); };
  const handleDragLeave = () => setIsDragging(false);

  const formatFileSize = (bytes: number) =>
    bytes < 1024 * 1024
      ? `${(bytes / 1024).toFixed(0)} KB`
      : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

  // ── Preview state ────────────────────────────────────────────────────────
  if (selectedFile && previewUrl) {
    return (
      <div className={['rounded-[12px] border border-[#D9E2EC] overflow-hidden bg-white', className].filter(Boolean).join(' ')}>
        {/* Image preview */}
        <div className="relative bg-[#0E2537] flex items-center justify-center" style={{ minHeight: 260 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={previewUrl}
            alt={`Preview of uploaded retinal image: ${selectedFile.name}`}
            className="max-h-[320px] w-auto object-contain"
          />
          <button
            onClick={onRemove}
            disabled={disabled}
            aria-label="Remove uploaded image"
            className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
          >
            <X size={16} aria-hidden />
          </button>
        </div>

        {/* File metadata */}
        <div className="px-5 py-4 border-t border-[#D9E2EC] flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3 min-w-0">
            <div className="shrink-0 w-9 h-9 rounded-[8px] bg-[#E0F2FE] flex items-center justify-center">
              <ImageIcon size={16} className="text-[#0369A1]" aria-hidden />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#102A43] truncate">{selectedFile.name}</p>
              <p className="text-xs text-[#52606D]">
                {formatFileSize(selectedFile.size)}
                {dimensions && ` · ${dimensions.width} × ${dimensions.height} px`}
              </p>
            </div>
          </div>
          <Button variant="ghost" size="sm" leftIcon={<X size={14} />} onClick={onRemove} disabled={disabled}>
            Remove
          </Button>
        </div>
      </div>
    );
  }

  // ── Upload zone ──────────────────────────────────────────────────────────
  return (
    <div className={className}>
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-label="Upload retinal image — drag and drop or press Enter to browse"
        aria-disabled={disabled}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => !disabled && inputRef.current?.click()}
        onKeyDown={(e) => { if ((e.key === 'Enter' || e.key === ' ') && !disabled) { e.preventDefault(); inputRef.current?.click(); } }}
        className={[
          'relative flex flex-col items-center justify-center gap-4',
          'min-h-[260px] rounded-[12px] border-2 border-dashed',
          'transition-all duration-150 cursor-pointer select-none',
          'focus-visible:outline-2 focus-visible:outline-[#0F766E] focus-visible:outline-offset-2',
          disabled
            ? 'border-[#D9E2EC] bg-[#F7FAFC] cursor-not-allowed opacity-60'
            : isDragging
            ? 'border-[#0F766E] bg-[#CCFBF1]/30'
            : 'border-[#D9E2EC] bg-[#F7FAFC] hover:border-[#0F766E] hover:bg-[#CCFBF1]/10',
        ].filter(Boolean).join(' ')}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".jpg,.jpeg,.png,image/jpeg,image/png"
          onChange={handleChange}
          className="sr-only"
          aria-hidden
          tabIndex={-1}
          disabled={disabled}
        />

        <div className={[
          'w-14 h-14 rounded-full flex items-center justify-center transition-colors',
          isDragging ? 'bg-[#0F766E] text-white' : 'bg-[#D9E2EC] text-[#52606D]',
        ].filter(Boolean).join(' ')} aria-hidden>
          <UploadCloud size={28} />
        </div>

        <div className="text-center px-4">
          <p className="text-base font-semibold text-[#102A43]">
            {isDragging ? 'Drop image here' : 'Drag and drop a fundus image here'}
          </p>
          <p className="mt-1 text-sm text-[#52606D]">
            or{' '}
            <span className="text-[#0F766E] font-medium underline underline-offset-2">
              choose an image
            </span>
          </p>
        </div>

        <p className="text-xs text-[#7B8794] text-center">
          Supported formats: JPG, JPEG, PNG · Maximum size: {MAX_SIZE_MB} MB
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-3 flex items-start gap-2 px-4 py-3 rounded-[8px] bg-[#FEE2E2] border border-[#FECACA] text-[#B91C1C]"
        >
          <AlertCircle size={16} className="shrink-0 mt-0.5" aria-hidden />
          <p className="text-sm font-clinical leading-snug">{error}</p>
        </div>
      )}
    </div>
  );
};
