'use client';

import React from 'react';
import Link from 'next/link';
import { Eye, ArrowRight } from 'lucide-react';
import { LanguageSwitcher, useTranslation } from '@/components/i18n/LanguageProvider';

export const PublicNav: React.FC = () => {
  const { t } = useTranslation();

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#07131C]/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-[#EAF2F4] font-heading font-bold text-lg tracking-tight focus-visible:outline-2 focus-visible:outline-[#4FD1C5] rounded-md px-1"
        >
          <span className="w-8 h-8 rounded-lg bg-[#FFA552] text-[#07131C] flex items-center justify-center shrink-0">
            <Eye size={18} aria-hidden />
          </span>
          <span>NetraMitra</span>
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

        <div className="flex items-center gap-3">
          <LanguageSwitcher variant="dark" />
          <Link
            href="/screening/new"
            className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] rounded-[8px] bg-[#FFA552] text-[#07131C] text-sm font-semibold hover:bg-[#ffb673] transition-colors focus-visible:outline-2 focus-visible:outline-[#4FD1C5]"
          >
            <span>{t.hero.ctaDemo}</span>
            <ArrowRight size={15} aria-hidden />
          </Link>
        </div>
      </div>
    </header>
  );
};
