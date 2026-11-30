# VORTRA

A Next.js fork of the original DELTA website and trading application at commit `5e4e96a11bc178f03459335a0a7438e1a03dcde4`.

This is the original dark interface, landing-page structure, typography, market board, product sections, roadmap and documentation. Branding uses VORTRA, the Vortra token ticker `$VTR`, and the supplied official image at `public/brand/vortra.png`. The original particle field uses that image's silhouette rather than DELTA's triangular mark. No custom Three.js landing redesign is included.

## Run

```powershell
npm.cmd ci
npm.cmd run dev
```

Production:

```powershell
npm.cmd run build
npm.cmd start
```

## Project structure

- `src/app`: Next.js routes, metadata, icon and API adapter.
- `src/components/views`: editable React views restored from the original HTML.
- `src/styles`: original page styles and shared typography.
- `public/scripts`: original landing behavior and guarded trading controllers.
- `src/lib/engine.cjs`: unchanged financial engine.
- `src/lib/runtime.cjs`: live/demo feeds and ledger persistence.
- `public/fonts`: self-hosted Archivo and Geist Mono, with their SIL Open Font License notices.

Routes: `/`, `/hooks`, `/vault`, `/rates`, `/positions`, `/docs`.

## Configuration

Copy `.env.example` to `.env.local` as needed. `DEMO_MODE=true` uses explicitly labelled captured prices. Live mode reads Hyperliquid equity perpetual markets and pauses trading when prices are stale.

`VTR_MINT` is optional; the legacy `DELTA_MINT` environment variable remains supported. No contract address is invented. Branding links point to `https://vortra.xyz` and `https://x.com/VortraFi`.

The application uses a simulation ledger. Connecting an address transfers no funds and requests no token approval. Existing chain settings, token decimals, account storage keys, financial calculations and transaction flows are preserved.

## Persistence and history

For continuous history and shared balances, run one persistent Node.js process with a writable `DATA_PATH` on a mounted volume. Do not share the file-backed ledger between replicas. A transactional database and authenticated accounts are needed before scaling or handling real value.

On Vercel, relative ledger paths resolve below writable temporary storage. That state can reset when instances stop or change. The vault chart labels temporary history, displays the first genuine observation immediately, and builds its curve as more observations accumulate. Permanent history requires durable storage.

Market reads are request-driven and coalesced. The original 300-second accrual cap after outages is retained.

## Validation

```powershell
npm.cmd test
npm.cmd run typecheck
npm.cmd run build
```

The integration suite requires a separate disposable demo server:

```powershell
$env:DEMO_MODE='true'
$env:DATA_PATH='./data/integration-ledger.json'
npm.cmd run start -- --port 3100
```

Run `npm.cmd run test:integration` in another terminal. Do not run that suite against a ledger you want to keep unchanged.

## Attribution

Original source: [DELTA](https://github.com/DELTAElysium/delta/tree/5e4e96a11bc178f03459335a0a7438e1a03dcde4), MIT licensed. Original copyright is preserved in `LICENSE`. Financial uses of delta-neutral terminology and compatibility storage keys intentionally remain unchanged.
