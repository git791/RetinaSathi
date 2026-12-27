'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import en from '@/i18n/en.json';
import hi from '@/i18n/hi.json';
import kn from '@/i18n/kn.json';

export type Locale = 'en' | 'hi' | 'kn';

type Translations = typeof en;

const DICTS: Record<Locale, Translations> = { en, hi, kn };

interface LanguageContextValue {
  locale: Locale;
  setLocale: (loc: Locale) => void;
  t: Translations;
}

const LanguageContext = createContext<LanguageContextValue>({
  locale: 'en',
  setLocale: () => {},
  t: en,
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [locale, setLocaleState] = useState<Locale>('en');

  useEffect(() => {
    Promise.resolve().then(() => {
      try {
        const saved = window.localStorage.getItem('netramitra_locale') as Locale | null;
        if (saved && DICTS[saved]) {
          setLocaleState(saved);
        }
      } catch {}
    });
  }, []);

  const setLocale = (loc: Locale) => {
    setLocaleState(loc);
    try {
      window.localStorage.setItem('netramitra_locale', loc);
    } catch {}
  };

  return (
    <LanguageContext.Provider value={{ locale, setLocale, t: DICTS[locale] }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useTranslation = () => useContext(LanguageContext);

export const LanguageSwitcher: React.FC<{ variant?: 'dark' | 'light' }> = ({
  variant = 'light',
}) => {
  const { locale, setLocale } = useTranslation();

  const options: Array<{ code: Locale; label: string; name: string }> = [
    { code: 'en', label: 'EN', name: 'English' },
    { code: 'hi', label: 'हिं', name: 'हिन्दी' },
    { code: 'kn', label: 'ಕನ್', name: 'ಕನ್ನಡ' },
  ];

  return (
    <div
      className={[
        'inline-flex items-center rounded-[8px] p-0.5 border text-xs font-medium',
        variant === 'dark'
          ? 'bg-white/5 border-white/15 text-[#EAF2F4]'
          : 'bg-[#F6F8F7] border-[#D9E2EC] text-[#10212B]',
      ].join(' ')}
      role="group"
      aria-label="Language selector"
    >
      {options.map((opt) => {
        const active = locale === opt.code;
        return (
          <button
            key={opt.code}
            type="button"
            onClick={() => setLocale(opt.code)}
            aria-pressed={active}
            aria-label={opt.name}
            className={[
              'px-1.5 sm:px-2.5 py-1 min-h-[30px] rounded-[6px] transition-colors focus-visible:outline-2 focus-visible:outline-[#0B6E6E] whitespace-nowrap',
              active
                ? variant === 'dark'
                  ? 'bg-[#FFA552] text-[#07131C] font-semibold'
                  : 'bg-[#0B6E6E] text-white font-semibold'
                : variant === 'dark'
                  ? 'text-[#CBD5E1] hover:text-white'
                  : 'text-[#4A5C66] hover:text-[#10212B]',
            ].join(' ')}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
};
