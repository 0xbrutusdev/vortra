import type { Metadata } from 'next';
import './globals.css';
import { brand } from '@/lib/brand';
import { archivo, geistMono } from '@/lib/fonts';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL || brand.website),
  title: { default: 'VORTRA · The derivatives layer for tokenized equities', template: '%s' },
  description: brand.description,
  applicationName: brand.name,
  icons: { icon: { url: '/icon?v=3', sizes: '64x64', type: 'image/png' }, ...(brand.logo ? { apple: brand.logo } : {}) },
  openGraph: { title: 'VORTRA · The derivatives layer for tokenized equities', description: brand.description, siteName: brand.name, type: 'website', url: brand.website },
  twitter: { card: 'summary_large_image', site: '@VortraFi', title: 'VORTRA · The derivatives layer for tokenized equities', description: brand.description },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" data-theme="dark" className={`${archivo.variable} ${geistMono.variable}`}><body>{children}</body></html>;
}
