'use client';

import React from 'react';
import Link from 'next/link';
import { Eye, ArrowRight } from 'lucide-react';
import { LanguageSwitcher, useTranslation } from '@/components/i18n/LanguageProvider';

export const PublicNav: React.FC = () => {
  const { t } = useTranslation();

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#07131C]/90 backdrop-blur-md overflow-x-clip">
      <div className="max-w-7xl mx-auto px-2.5 sm:px-6 h-16 flex items-center justify-between gap-1.5 sm:gap-3 min-w-0">
        <Link
          href="/"
          className="flex items-center gap-1.5 sm:gap-2 text-[#EAF2F4] font-heading font-bold text-sm sm:text-lg tracking-tight focus-visible:outline-2 focus-visible:outline-[#4FD1C5] rounded-md px-0.5 shrink-0"
        >
          <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#FFA552] text-[#07131C] flex items-center justify-center shrink-0">
            <Eye size={16} aria-hidden />
          </span>
          <span className="whitespace-nowrap">NetraMitra</span>
        </Link>

        <nav aria-label="Public navigation" className="hidden md:flex items-center gap-6 text-sm">
          <Link href="/" className="text-[#EAF2F4] hover:text-[#4FD1C5] transition-colors">
            {t.nav.home}
          </Link>
          <Link href="/how-it-works" className="text-[#9FB3BD] hover:text-[#EAF2F4] transition-colors">
            {t.nav.howItWorks}
          </Link>
          <Link href="/simulation" className="text-[#9FB3BD] hover:text-[#EAF2F4] transition-colors">
            {t.nav.simulation}
          </Link>
          <Link href="/dashboard" className="text-[#9FB3BD] hover:text-[#EAF2F4] transition-colors">
            {t.nav.overview}
          </Link>
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-3 min-w-0 shrink-0">
          <LanguageSwitcher variant="dark" />
          <Link
            href="/screening/new"
            className="inline-flex items-center gap-1 px-2.5 sm:px-4 py-1.5 sm:py-2 min-h-[34px] sm:min-h-[40px] rounded-[8px] bg-[#FFA552] text-[#07131C] text-[11px] sm:text-sm font-semibold hover:bg-[#ffb673] transition-colors whitespace-nowrap max-w-[115px] sm:max-w-none truncate focus-visible:outline-2 focus-visible:outline-[#4FD1C5]"
          >
            <span className="truncate">{t.hero.ctaDemo}</span>
            <ArrowRight size={14} className="hidden sm:inline shrink-0" aria-hidden />
          </Link>
        </div>
      </div>
    </header>
  );
};
