import { BrandWordmark } from '@/components/brand-wordmark';
import { ContractAddress } from './contract-address';
import { CoreExperience } from './core-experience';
import { LandingMetrics } from './metrics';
import { LandingNavigation } from './navigation';
import { MarketTerminal } from './markets/market-terminal';
import { LandingRoadmap } from './roadmap';

const products = [
  { id: 'liquidity', label: 'Hedged liquidity', title: 'Liquidity with a counterweight.', text: 'A stock position on one side. A perpetual hedge on the other. Each pool adjusts its fee to the perp basis and resizes its short after a swap.', detail: 'Earn swap fees and funding. Hedging reduces directional exposure; basis movements, funding reversals and trading costs still affect returns.', href: '/hooks', cta: 'Explore liquidity pools', terms: ['Basis-aware fees', 'Responsive hedge', 'Stock / USDC'] },
  { id: 'basis', label: 'Basis vaults', title: 'Two markets. One position.', text: 'Long the equity. Short its perpetual. The basis vault holds both legs and collects the funding paid to shorts, with deposits and withdrawals priced at net asset value.', detail: 'The engine allocates across up to five positive-funding markets and rebalances hourly. Funding and changes in the spot–perp basis determine the result.', href: '/vault', cta: 'Enter the basis vault', terms: ['Long spot / short perp', 'NAV-priced shares', 'Hourly allocation'] },
  { id: 'funding', label: 'Tradable funding', title: 'A rate becomes a market.', text: 'Hold a funding stream as an fToken. Exchange floating exposure for a fixed rate. Or take a defined-premium view with a funding cap or floor.', detail: 'fTokens compound hourly funding. Rate swaps run for 30 days. Caps and floors settle on accrued funding over seven days. Funding can turn negative.', href: '/rates', cta: 'Explore funding markets', terms: ['Funding tokens', 'Fixed / floating swaps', 'Caps & floors'] },
  { id: 'perpetuals', label: 'Tokenized perpetuals', title: 'A position, made portable.', text: 'Open a leveraged long or short and hold its equity as shares. Transfer a portion, list shares for sale, or redeem them to close that part of the position.', detail: 'Funding and liquidation follow the position. The share price reflects equity, and leverage can consume the full margin posted.', href: '/positions', cta: 'Explore position tokens', terms: ['Transferable shares', 'Partial redemption', 'Secondary listings'] },
];

export default function Landing() {
  const configuredAddress=process.env.VTR_MINT||process.env.DELTA_MINT||'';
  const address=/^0x[\da-f]{40}$/i.test(configuredAddress)?configuredAddress:'';
  return <div className="v-landing">
    <LandingNavigation />
    <main>
      <div className="v-story" id="v-story">
        <CoreExperience />
        <section className="v-stage v-hero" id="top" data-core-stage="0">
          <div className="v-story-copy"><p className="v-eyebrow v-hero-eyebrow"><span>Equity derivatives</span><span className="v-chain-label">Elysium Chain</span></p><h1><span>Every stock token</span>{' '}<em>needs a perp.</em></h1><p className="v-intro">Hedge stock exposure. Trade both directions. Put funding to work. VORTRA connects stock tokens to perpetual markets on <strong className="v-chain-name">Elysium Chain.</strong></p><div className="v-actions"><a className="v-button" href="/hooks">Launch App</a><a className="v-text-link" href="#markets">Explore markets</a></div><ContractAddress address={address} /><LandingMetrics /></div>
        </section>
      </div>
      <MarketTerminal />
      <section className="v-overview" id="overview"><div><p className="v-eyebrow">A market is more than its price</p><h2>Put the whole<br/><em>market to work.</em></h2></div><div><p>A tokenized stock is a starting point. VORTRA connects it to hedged liquidity, a basis strategy, funding markets and transferable perpetual positions.</p><p className="v-muted">One engine reads Hyperliquid’s equity oracle, mark and hourly funding. Each mechanism puts those numbers to a different use.</p><a className="v-text-link" href="/docs">Understand the protocol</a></div></section>
      <section className="v-products" id="mechanisms" aria-label="Protocol products">{products.map(p=><article id={p.id} key={p.id}><p className="v-eyebrow">{p.label}</p><h3>{p.title}</h3><p>{p.text}</p><ul className="v-product-terms">{p.terms.map(t=><li key={t}>{t}</li>)}</ul><p className="v-product-risk">{p.detail}</p><a className="v-text-link" href={p.href}>{p.cta}</a></article>)}</section>
      <section className="v-unified" id="architecture"><div><p className="v-eyebrow">Unified infrastructure</p><h2>Four mechanisms.<br/><em>One derivatives layer.</em></h2><p>Shared market data. Consistent accounting. A connected set of tools for equity and perpetual exposure.</p></div><div><div className="v-architecture"><span>Hyperliquid oracle · perpetual mark · hourly funding</span><div><a href="/hooks">Pools</a><a href="/vault">Vault</a><a href="/rates">Rates</a><a href="/positions">Positions</a></div><span>Elysium Chain</span></div><a className="v-button" href="/hooks">Launch VORTRA</a></div></section>
      <LandingRoadmap />
      <section className="v-disclosure"><div><p className="v-eyebrow">Know the system</p><h2>Clear mechanics.<br/><em>Visible risk.</em></h2></div><div><p>The current application uses a simulation ledger with live or explicitly labelled demo prices. Connecting an address does not transfer funds or request approval. Hedging does not remove basis, funding or liquidation risk.</p><p>$VTR is the Vortra token identity. No new token deployment or contract address is announced here.</p><a className="v-text-link" href="/docs#risk">Read the mechanics and risks</a></div></section>
    </main>
    <footer className="v-footer"><BrandWordmark /><p>Where markets converge.</p><nav aria-label="Footer"><a href="/docs">Documentation</a><a href="https://x.com/VortraFi" target="_blank" rel="noopener noreferrer">X / VortraFi</a><a href="/hooks">Application</a></nav><small>VORTRA · Elysium Chain · $VTR</small></footer>
  </div>;
}
