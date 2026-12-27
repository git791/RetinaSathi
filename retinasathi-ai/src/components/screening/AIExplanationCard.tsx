'use client';
import React, { useEffect, useState, useSyncExternalStore } from 'react';
import { Sparkles, AlertCircle, Loader2, Volume2, Square } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useTranslation } from '@/components/i18n/LanguageProvider';
import type { ScreeningResult } from '@/types/screening';

interface AIExplanationCardProps {
  result: ScreeningResult;
}

export const AIExplanationCard: React.FC<AIExplanationCardProps> = ({ result }) => {
  const [explanation, setExplanation] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [model, setModel] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const canSpeak = useSyncExternalStore(
    () => () => {},
    () => typeof window !== 'undefined' && 'speechSynthesis' in window,
    () => false
  );
  const { locale, t } = useTranslation();

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleReadAloud = () => {
    if (!explanation || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(explanation);
    utterance.lang = locale === 'hi' ? 'hi-IN' : locale === 'kn' ? 'kn-IN' : 'en-IN';
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleExplain = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      const payload = {
        screeningId: result.screeningId,
        status: result.qualityStatus === 'UNGRADABLE' ? 'UNGRADABLE' : 'COMPLETED',
        quality: {
          status: result.qualityStatus,
          score: result.qualityScore || 1.0,
          focusScore: 1.0,
          illuminationScore: 1.0,
          fovScore: 1.0,
          fovFraction: 1.0,
          action: result.qualityStatus === 'UNGRADABLE' ? 'RECAPTURE' : 'PROCEED',
          message: ""
        },
        aiResult: result.predictedLevel !== null ? {
          predictedLevel: result.predictedLevel,
          predictedClass: result.predictedClass || '',
          confidence: result.confidence || 0.0,
          referable: result.referralStatus === 'REFERABLE',
          referralStatus: result.referralStatus,
          recommendation: result.recommendation || ''
        } : null,
        explainability: result.hasGradCAM ? {
          type: 'GRAD_CAM',
          image: result.gradCAMUrl || ''
        } : null
      };

      const res = await fetch(`${apiUrl}/api/v1/explain`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        throw new Error('Failed to get explanation');
      }

      const data = await res.json();
      if (data.success) {
        setExplanation(data.explanation);
        setModel(data.model);
      } else {
        setError(data.error || 'AI explanation service unavailable');
      }
    } catch {
      setError('AI explanation is currently unavailable. The original screening result and model-attention visualization remain available.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card padding="md">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-bold text-[#102A43] flex items-center gap-2">
          <Sparkles size={18} className="text-[#0284C7]" />
          AI Explanation
        </h2>
        <span className="text-xs text-[#7B8794] font-clinical">Optional LLM Insight</span>
      </div>

      {!explanation && !isLoading && !error && (
        <div className="flex flex-col items-center justify-center py-6 text-center">
          <p className="text-sm text-[#52606D] mb-4">
            Generate a human-readable explanation of the AI screening result and model attention.
          </p>
          <Button onClick={handleExplain} variant="outline" size="sm" leftIcon={<Sparkles size={16} />}>
            {t.result.explainButton}
          </Button>
        </div>
      )}

      {isLoading && (
        <div className="flex flex-col items-center justify-center py-6 text-center text-[#52606D]">
          <Loader2 size={24} className="animate-spin mb-2 text-[#0284C7]" />
          <p className="text-sm">Generating explanation...</p>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-md bg-[#FEE2E2] border border-[#FECACA] flex items-start gap-3 text-sm text-[#B91C1C]">
          <AlertCircle size={16} className="shrink-0 mt-0.5" />
          <p>{error}</p>
        </div>
      )}

      {explanation && !isLoading && (
        <div className="space-y-4">
          {canSpeak && (
            <div className="flex justify-end">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleReadAloud}
                leftIcon={isSpeaking ? <Square size={14} /> : <Volume2 size={14} />}
              >
                {isSpeaking ? t.result.stopReading : t.result.readAloud}
              </Button>
            </div>
          )}
          <div className="p-4 rounded-md bg-gray-50 border whitespace-pre-wrap text-sm text-[#102A43] leading-relaxed">
            {explanation}
          </div>
          
          <div className="text-xs text-[#7B8794] space-y-2 border-t pt-3">
            <p><strong>Model:</strong> {model}</p>
            <p><strong>Purpose:</strong> Explanation of the existing AI screening result.</p>
            <p><strong>Disclaimer:</strong> This explanation is generated from the AI screening output and model-attention visualization. It does not replace professional clinical evaluation.</p>
          </div>
        </div>
      )}
    </Card>
  );
};
