import type { MetadataRoute } from 'next';
import { brand } from '@/lib/brand';
export default function manifest(): MetadataRoute.Manifest {
  return { name: brand.name, short_name: brand.name, description: brand.description, start_url: '/', display: 'standalone', background_color: '#F5F7F6', theme_color: '#153B34', icons: brand.logo ? [{ src: brand.logo, sizes: 'any', purpose: 'any' }] : [] };
}
