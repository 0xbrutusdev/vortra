# VORTRA

Where markets converge. The unified derivatives layer for tokenized equities on Elysium.

Next.js 16 App Router, React 19, TypeScript and Three.js. Node.js 22.18 or newer (Node 22.23+ recommended).

## Run

```sh
npm install
npm run dev
```

Open http://localhost:3000. On Windows PowerShell, use npm.cmd if execution policy blocks npm.ps1. Restart an existing development server after changing environment variables.

Copy .env.example to .env.local when you need configuration. DEMO_MODE=false uses the public Hyperliquid equity feed. Stale or unavailable live prices pause trading. DEMO_MODE=true enables an explicitly labelled offline simulation using a captured market snapshot; it is not live market data. Demo and live modes retain their existing separate ledger files.

## Brand and assets

- Project: VORTRA. Token identity: Vortra / $VTR.
- Website: https://vortra.xyz
- X: https://x.com/VortraFi
- Official supplied asset: logo.png, copied unchanged to public/brand/vortra.png.
- The official image is used for navigation, browser icons, the manifest, token-image metadata, the Open Graph share image.
- Brand metadata lives in src/lib/brand.ts. NEXT_PUBLIC_VORTRA_LOGO optionally overrides the official public asset path.
- No new token contract is invented or announced. VTR_MINT is optional; an existing DELTA_MINT setting remains supported for deployment compatibility. A configured historical address is not proof of a new $VTR deployment.

## Products

- /hooks: stock/USDC swaps, liquidity deposits and withdrawals, basis-aware fees, simulated perp hedges and hook trace.
- /vault: deposits and withdrawals at NAV, funding-ranked allocations, leg breakdown and share history.
- /rates: funding tokens, 30-day fixed/floating swaps, seven-day funding caps and floors.
- /positions: leveraged long/short shares, transfers, partial redemption, listings, purchases and cancellation.
- /docs: the accounting formulas, fees, risks and JSON API.

The current application is a simulation ledger. Selecting a valid EVM address opens an account with 10,000 ledger USDC. Address selection is not authentication. There are no real fund transfers, signatures, approvals or on-chain contract executions. Nothing is written to the upstream project's API.

## Interactive landing and market terminal

Typography follows DELTA's live stylesheet: variable Archivo for body text and expanded medium-weight headings, Geist Mono for interface labels and financial data. Fonts are self-hosted through next/font/local with preloading; no runtime Google Fonts stylesheet is required. The SIL Open Font License notices are included under public/fonts. Headline width, tracking and weight follow the source, with responsive sizes adapted to VORTRA's existing layout.

The hero uses a transparent Three.js rendering of the four-part VORTRA sculpture. It initializes on page load, independently of mouse movement. Pointer-driven tilt, magnetic displacement and lighting are disabled. The three former scene/scroll captions have been removed.

On initial load, the model area stays transparent until the actual WebGL scene has rendered its first successful frame. No approximate poster or alternate logo is displayed while loading. Transient initialization and context-loss failures get bounded retries. If all retries fail, a small unavailable message appears. GPU resources are released on unmount and initialization failure.

The compact landing includes a full-width market overview with symbol/company search, positive/negative funding filters, a persistent browser-local watchlist, sortable quotes, protocol activity and direct product links. Quotes and ledger figures come from the existing local API. Individual-market charts and trade previews stay off the landing page.

Market links open the corresponding market in /hooks. /rates also accepts a market through the URL, and /positions accepts a market, side, notional and leverage for review; URL parameters never submit a trade.

Desktop rendering includes ambient occlusion with an adaptive lower-quality fallback. Mobile geometry and DPR are reduced. Hidden/offscreen rendering pauses. Reduced-motion preference stops automatic motion. The landing remains usable if WebGL is unavailable.

Application pages preserve their accounting and transaction flows. Loading, retry and outdated-data states remain explicit, and unavailable page data pauses trading until recovery. Original storage keys and persisted ledgers remain compatible.

## Verification

```sh
npm test
npm run typecheck
npm run build
```

Tests cover accounting, ledger persistence and rollback, stale-feed behavior, procedural geometry, arbitrarily slow/reversed morph updates, connected funding paths, bounded camera movement and timeline continuity. Controller tests cover request coalescing, visible retry/error states and trading being paused while page data is unavailable. There is no configured lint task.

HTTP integration tests use a separate disposable server and create simulation trades:

```powershell
# Terminal 1, after npm.cmd run build:
$env:DEMO_MODE='true'
$env:DATA_PATH='./data/integration-ledger.json'
npm.cmd run start -- --port 3100

# Terminal 2:
npm.cmd run test:integration
```

Set TEST_BASE_URL for another local port. The HTTP suite checks all pages, branding, market reads, swaps, liquidity, vault shares, funding products, position transfers/listings, malformed requests and origin rejection.

Browser rendering, mouse behavior and mobile layout still require visual QA when a connected browser is available. Automated build and geometry tests do not establish a measured 60 FPS result.

## Deployment

Build with npm run build and run npm start on one persistent Node.js instance with a writable DATA_PATH on a mounted volume. The file-backed ledger must not be shared between replicas or hosted on ephemeral serverless storage. A transactional database and authenticated accounts are necessary before scaling or handling real value.

Vercel preview deployments resolve relative DATA_PATH values beneath the function's writable temporary directory. This prevents read-only filesystem errors from rolling back fresh prices. The API labels storage as ephemeral, and the vault chart explains that preview history can reset across server restarts or instances. A single recorded price is shown as a point; a curve appears as more genuine observations accumulate. This preview mode is not persistent storage. Use a durable database or a persistent server host for shared vault balances and continuous history.

Market reads are coalesced and request-driven. The app polls during use; no feed runs when there is no traffic. The original 300-second accrual cap after outages is retained. Seven-day funding history is fetched asynchronously while serving traffic.

## Attribution

The accounting engine and original application were forked from the MIT-licensed DELTA source at https://github.com/DELTAElysium/delta, commit 5e4e96a11bc178f03459335a0a7438e1a03dcde4. Original copyright attribution is preserved in LICENSE. Financial uses of delta-neutral terminology and compatibility storage keys intentionally remain unchanged. The initial migration script is archived to prevent overwriting the rebranded interface.
