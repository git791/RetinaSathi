'use client';
/**
 * GradCAMViewer — NetraMitra Screening Component
 *
 * Three-tab image viewer: Original | Enhanced | Model Attention
 *
 * IMPORTANT CLINICAL LABELING:
 *   - Tab label: "Model Attention" (NOT "Disease Location")
 *   - Overlay disclaimer always visible
 *   - Demo watermark on Model Attention view
 *
 * The Grad-CAM overlay in demo mode is a CSS radial-gradient simulation.
 * It is clearly labeled as a demonstration visualization.
 *
 * Spec §26-27.
 */
import React, { useState, useRef, useEffect } from 'react';
import { Info } from 'lucide-react';

type ViewTab = 'original' | 'enhanced' | 'attention';

interface GradCAMViewerProps {
  originalUrl: string;
  enhancedUrl?: string;
  gradCAMUrl?: string;
  /** Whether image was enhanced (shows Enhanced tab) */
  wasEnhanced: boolean;
  /** Alt description for the image */
  altText?: string;
  className?: string;
}

export const GradCAMViewer: React.FC<GradCAMViewerProps> = ({
  originalUrl,
  enhancedUrl,
  gradCAMUrl,
  wasEnhanced,
  altText = 'Retinal fundus image',
  className = '',
}) => {
  const [activeTab, setActiveTab] = useState<ViewTab>('original');
  const [overlayOpacity, setOverlayOpacity] = useState(0.55);
  const containerRef = useRef<HTMLDivElement>(null);

  const tabs: { id: ViewTab; label: string; show: boolean }[] = [
    { id: 'original', label: 'Original', show: true },
    { id: 'enhanced', label: 'Enhanced', show: wasEnhanced },
    { id: 'attention', label: 'Model Attention', show: true },
  ];

  const activeImageUrl =
    activeTab === 'enhanced' && enhancedUrl
      ? enhancedUrl
      : originalUrl;

  return (
    <div className={['flex flex-col', className].filter(Boolean).join(' ')}>
      {/* Tab bar */}
      <div
        className="flex gap-1 p-1 bg-[#F7FAFC] rounded-[10px] border border-[#D9E2EC] mb-3"
        role="tablist"
        aria-label="Image view options"
      >
        {tabs.filter((t) => t.show).map((tab) => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={activeTab === tab.id}
            aria-controls={`tabpanel-${tab.id}`}
            onClick={() => setActiveTab(tab.id)}
            className={[
              'flex-1 px-3 py-2 text-xs font-semibold rounded-[7px] transition-colors duration-150',
              'focus-visible:outline-2 focus-visible:outline-[#0F766E] focus-visible:outline-offset-1',
              activeTab === tab.id
                ? 'bg-white text-[#0F766E] shadow-sm border border-[#D9E2EC]'
                : 'text-[#52606D] hover:text-[#102A43]',
            ].filter(Boolean).join(' ')}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Image panel */}
      <div
        ref={containerRef}
        id={`tabpanel-${activeTab}`}
        role="tabpanel"
        aria-label={`${activeTab === 'attention' ? 'Model Attention view' : activeTab === 'enhanced' ? 'Enhanced image' : 'Original image'}`}
        className="relative rounded-[12px] overflow-hidden bg-[#0A1929] flex items-center justify-center"
        style={{ minHeight: 300 }}
      >
        {/* Base image */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={activeImageUrl}
          alt={
            activeTab === 'attention'
              ? `Model attention overlay on ${altText}`
              : activeTab === 'enhanced'
              ? `Enhanced version of ${altText}`
              : altText
          }
          className="max-h-[360px] w-full object-contain"
          style={
            activeTab === 'enhanced'
              ? { filter: 'contrast(1.12) brightness(1.06) saturate(1.05)' }
              : undefined
          }
        />

        {/* Grad-CAM overlay */}
        {activeTab === 'attention' && (
          <div
            className="absolute inset-0 pointer-events-none flex items-center justify-center"
            style={{ opacity: overlayOpacity }}
            aria-hidden
          >
            {gradCAMUrl ? (
              // Real MATLAB Grad-CAM Image
              <img
                src={gradCAMUrl}
                alt="Actual Model Attention Heatmap"
                className="max-h-[360px] w-full object-contain"
                style={{ mixBlendMode: 'screen' }}
              />
            ) : (
              // Simulated heatmap for mock mode
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: `
                    radial-gradient(ellipse 28% 22% at 42% 48%, rgba(255,60,0,0.82) 0%, rgba(255,140,0,0.55) 40%, transparent 70%),
                    radial-gradient(ellipse 18% 14% at 62% 38%, rgba(255,200,0,0.65) 0%, transparent 60%),
                    radial-gradient(ellipse 22% 18% at 34% 58%, rgba(255,100,0,0.50) 0%, transparent 65%),
                    radial-gradient(ellipse 40% 35% at 50% 50%, rgba(255,80,0,0.12) 0%, transparent 80%)
                  `,
                  mixBlendMode: 'screen',
                }}
              />
            )}
          </div>
        )}

        {/* Demo badge on attention view if mock mode */}
        {activeTab === 'attention' && !gradCAMUrl && (
          <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2 py-1 rounded-[6px] bg-black/70 text-yellow-300 text-[11px] font-bold">
            <span aria-hidden>⚠</span>
            DEMO VISUALIZATION
          </div>
        )}
      </div>

      {/* Opacity control — only for Model Attention */}
      {activeTab === 'attention' && (
        <div className="flex items-center gap-3 mt-3 px-1">
          <label
            htmlFor="overlay-opacity"
            className="text-xs text-[#52606D] whitespace-nowrap shrink-0"
          >
            Overlay intensity
          </label>
          <input
            id="overlay-opacity"
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={overlayOpacity}
            onChange={(e) => setOverlayOpacity(Number(e.target.value))}
            className="flex-1 h-1 accent-[#0F766E] cursor-pointer"
            aria-label={`Model attention overlay intensity: ${Math.round(overlayOpacity * 100)}%`}
          />
          <span className="text-xs text-[#52606D] tabular-nums w-8 text-right">
            {Math.round(overlayOpacity * 100)}%
          </span>
        </div>
      )}

      {/* Disclaimer — always visible on attention tab */}
      {activeTab === 'attention' && (
        <div className="mt-3 flex items-start gap-2 px-3 py-2.5 rounded-[8px] bg-[#E0F2FE] border border-[#7DD3FC]">
          <Info size={14} className="text-[#0369A1] shrink-0 mt-0.5" aria-hidden />
          <p className="text-xs text-[#0369A1] font-clinical leading-relaxed">
            Highlighted regions indicate image areas that contributed to the model&apos;s prediction.
            This is classification explainability (Grad-CAM), not validated lesion segmentation.
            Intended to support review — not a substitute for clinical examination.
          </p>
        </div>
      )}
    </div>
  );
};
