import type { Metadata } from 'next';
import { Inter, Source_Sans_3 } from 'next/font/google';
import './globals.css';

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
  display: 'swap',
});

const sourceSans3 = Source_Sans_3({
  variable: '--font-source-sans',
  subsets: ['latin'],
  display: 'swap',
  weight: ['300', '400', '600', '700'],
});

export const metadata: Metadata = {
  title: 'NetraMitra — Explainable AI Retinal Screening',
  description:
    'Explainable AI-assisted diabetic retinopathy screening for resource-constrained healthcare workflows.',
  keywords: [
    'diabetic retinopathy',
    'AI screening',
    'retinal screening',
    'explainable AI',
    'fundus imaging',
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
      className={`${inter.variable} ${sourceSans3.variable} h-full`}
    >
      <body className="h-full antialiased">{children}</body>
    </html>
  );
}
