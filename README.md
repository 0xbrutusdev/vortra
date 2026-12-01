# VORTRA

Where markets converge.

VORTRA is a derivatives platform for tokenized equities on Elysium, with market data from Hyperliquid.

## Products

- **Hooks** — Stock swaps and hedged liquidity pools.
- **Basis Vault** — Long-stock, short-perpetual strategies that collect funding.
- **Funding Rates** — Funding tokens, fixed-rate swaps, caps, and floors.
- **Position Tokens** — Tokenized perpetual positions to trade, transfer, and redeem.

The app currently uses a simulation ledger. Accounts start at 0 USDC; connecting a wallet does not credit or transfer funds. Trading requires sufficient ledger funds or asset holdings.

## Getting started

Requires Node.js 22 or later.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Copy `.env.example` to `.env.local` to customize configuration.

## Build and test

```sh
npm test
npm run build
npm start
```

## Links

[Website](https://vortra.xyz) · [X](https://x.com/VortraFi)

## License

[MIT](LICENSE)
