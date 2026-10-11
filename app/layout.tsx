import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { AppProvider } from '../lib/store';
import AppShell from '../components/AppShell';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'),
  title: 'Dodici — Atlante delle tonalità',
  description: 'Scala, arpeggio e campo armonico delle dodici tonalità maggiori e minori naturali.',
  icons: { icon: '/favicon.svg' },
  openGraph: {
    title: 'Dodici — Atlante delle tonalità',
    description: 'Scala, arpeggio e campo armonico delle dodici tonalità maggiori e minori naturali.',
    images: [
      {
        url: '/og.png',
        width: 1733,
        height: 909,
        alt: 'Dodici, atlante interattivo delle tonalità maggiori e minori naturali',
      },
    ],
  },
  twitter: { card: 'summary_large_image', images: ['/og.png'] },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="it" data-scroll-behavior="smooth">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <AppProvider>
          <AppShell>{children}</AppShell>
        </AppProvider>
      </body>
    </html>
  );
}
