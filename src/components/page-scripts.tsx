'use client';

import Script from 'next/script';
import { useState } from 'react';

/**
 * Compatibility boundary for the upstream DOM controllers. Next renders the
 * page as React; controllers start only after hydration, in dependency order.
 * Routes deliberately use document navigation to isolate global controller state.
 */
export function PageScripts({ page }: { page: string }) {
  const [ready, setReady] = useState(false);
  return <>
    <Script src="/scripts/common.js" strategy="afterInteractive" onReady={() => setReady(true)} />
    {ready && <Script src={`/scripts/${page}.js`} strategy="afterInteractive" />}
    <noscript><p style={{ padding: '24px', textAlign: 'center' }}>Enable JavaScript to load market data and use the simulated trading ledger.</p></noscript>
  </>;
}
