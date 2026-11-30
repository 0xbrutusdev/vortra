import { brand } from '@/lib/brand';

export function BrandWordmark({ beta = false }: { beta?: boolean }) {
  return <a className="v-wordmark" href="/" aria-label={beta ? 'VORTRA beta home' : 'VORTRA home'}>
    {brand.logo && <span className={`v-wordmark-icon ${brand.logo === '/brand/vortra.png' ? 'is-official' : ''}`}><img src={brand.logo} alt="" width="30" height="30" /></span>}
    <span>VORTRA</span>
    {beta && <span className="v-beta-badge">Beta</span>}
  </a>;
}
