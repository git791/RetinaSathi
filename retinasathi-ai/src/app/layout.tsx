import type { Metadata } from 'next';
import {
  Sora,
  Atkinson_Hyperlegible_Next,
  Atkinson_Hyperlegible_Mono,
  Noto_Sans_Devanagari,
  Noto_Sans_Kannada,
} from 'next/font/google';
import { LanguageProvider } from '@/components/i18n/LanguageProvider';
import './globals.css';

const sora = Sora({
  variable: '--font-sora',
  subsets: ['latin'],
  weight: ['600', '700'],
  display: 'swap',
});

const atkinson = Atkinson_Hyperlegible_Next({
  variable: '--font-atkinson',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
});

const atkinsonMono = Atkinson_Hyperlegible_Mono({
  variable: '--font-atkinson-mono',
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  display: 'swap',
});

const notoDevanagari = Noto_Sans_Devanagari({
  variable: '--font-devanagari',
  subsets: ['devanagari'],
  weight: ['400', '600', '700'],
  display: 'swap',
});

const notoKannada = Noto_Sans_Kannada({
  variable: '--font-kannada',
  subsets: ['kannada'],
  weight: ['400', '600', '700'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'NetraMitra — Explainable AI Retinal Screening',
  description:
    'Explainable AI-assisted diabetic retinopathy screening for rural primary healthcare centres in India.',
  keywords: [
    'diabetic retinopathy',
    'AI screening',
    'retinal screening',
    'explainable AI',
    'fundus imaging',
    'NetraMitra',
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${sora.variable} ${atkinson.variable} ${atkinsonMono.variable} ${notoDevanagari.variable} ${notoKannada.variable} h-full`}
    >
      <body className="h-full antialiased">
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
