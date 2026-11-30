const phases = [
  { title: 'The engine.', status: 'Available', available: true, content: <>Oracle prices, perpetual marks and hourly funding for sixteen equity markets, read from Hyperliquid. Live feeds or labelled demo prices power the VORTRA ledger.</> },
  { title: 'Four products.', status: 'Available', available: true, content: <><a href="/hooks">Hedged liquidity pools</a>, the <a href="/vault">basis vault</a>, <a href="/rates">funding markets</a> and <a href="/positions">position tokens</a>, connected through one simulation ledger.</> },
  { title: '$VTR on Elysium Chain.', status: 'Coming soon', available: false, content: <>Vortra’s token is coming to Elysium Chain to support the next phase of VORTRA’s development. Launch details will be shared through official VORTRA channels.</> },
  { title: 'Onchain contracts.', status: 'Next', available: false, content: <>Bring the hedging hook to Uniswap v4 pools and the basis vault to an onchain share, with hedges placed on Hyperliquid. This is the planned transition from ledger accounting to contracts.</> },
  { title: 'Options on funding.', status: 'Available', available: true, content: <><a href="/rates">Caps and floors</a> on the funding rate, with a seven-day term and settlement based on accrued Hyperliquid funding. Available today in the simulation ledger.</> },
];

export function LandingRoadmap() {
  return <section className="v-roadmap" id="roadmap" aria-labelledby="roadmap-heading">
    <div className="v-roadmap-heading"><div><p className="v-eyebrow">From ledger to contracts</p><h2 id="roadmap-heading">The VORTRA <em>roadmap.</em></h2></div><p>The market engine comes first. Onchain execution is the next layer. Available products below run on the simulation ledger; they do not indicate deployed contracts.</p></div>
    <ol className="v-roadmap-phases">{phases.map((phase,index)=><li key={phase.title}>
      <div className="v-roadmap-phase"><span>Phase {index+1}</span><span className={phase.available?'is-available':''}>{phase.status}</span></div>
      <h3>{phase.title}</h3><p>{phase.content}</p>
    </li>)}</ol>
    <div className="v-roadmap-actions"><a className="v-button" href="/docs">Read the docs <span aria-hidden="true">↗</span></a><a className="v-text-link" href="/hooks">Open the pools ↗</a><a className="v-text-link" href="/vault">Open the vault ↗</a></div>
  </section>;
}
