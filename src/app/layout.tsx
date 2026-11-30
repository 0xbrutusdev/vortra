import type { Metadata } from 'next';
import './globals.css';
import '@/styles/light.css';
import { brand } from '@/lib/brand';
import { archivo, geistMono } from '@/lib/fonts';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL || brand.website),
  title: { default: 'VORTRA · Stock tokens need perps on Elysium Chain', template: '%s' },
  description: brand.description,
  applicationName: brand.name,
  icons: { icon: { url: '/icon?v=3', sizes: '64x64', type: 'image/png' }, ...(brand.logo ? { apple: brand.logo } : {}) },
  openGraph: { title: 'VORTRA · Stock tokens need perps on Elysium Chain', description: brand.description, siteName: brand.name, type: 'website', url: brand.website },
  twitter: { card: 'summary_large_image', site: '@VortraFi', title: 'VORTRA · Stock tokens need perps on Elysium Chain', description: brand.description },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" data-theme="light" className={`${archivo.variable} ${geistMono.variable}`}><body>{children}</body></html>;
}
