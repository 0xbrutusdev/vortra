// Node-only adapter. The MIT-licensed accounting engine stays independent of Next.
// A single process owns this ledger. Do not run replicas against the same file.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { createEngine, STOCKS, C, isWallet } = require('./engine.cjs');
const snapshot = require('./market-snapshot.json');
const KEY = Symbol.for('vortra.next.runtime.v2');

function createRuntime() {
  const demo = process.env.DEMO_MODE === 'true';
  const serverless = process.env.VERCEL === '1';
  const configuredPath = process.env.DATA_PATH || (demo ? 'data/demo-ledger.json' : 'data/ledger.json');
  // Vercel's application directory is read-only. Relative ledger paths are
  // temporary preview state there; mounted storage on a persistent host is unchanged.
  const dataPath = serverless && !path.isAbsolute(configuredPath)
    ? path.resolve(os.tmpdir(), 'vortra', configuredPath)
    : path.resolve(configuredPath);
  let db = {};
  try { db = JSON.parse(fs.readFileSync(dataPath, 'utf8')); }
  catch (error) { if (error.code !== 'ENOENT') throw new Error('Cannot read ledger: ' + error.message); }
  let eng = createEngine(db);
  // Seed display data only. In live mode, writes remain disabled until a fresh pull.
  if (!eng.markets().length) eng.mark(snapshot);
  let lastOk = 0, lastAttempt = 0, pending = null, lastError = null;
  let historyAt = 0;
  const apr7 = {};
  const dex = process.env.HL_DEX || 'xyz';
  const url = process.env.HL_URL || 'https://api.hyperliquid.xyz/info';
  const persist = () => {
    fs.mkdirSync(path.dirname(dataPath), { recursive: true });
    fs.writeFileSync(dataPath + '.tmp', JSON.stringify(db));
    fs.renameSync(dataPath + '.tmp', dataPath);
  };
  const hl = async (body) => {
    const r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(8000), cache: 'no-store' });
    if (!r.ok) throw new Error('Hyperliquid HTTP ' + r.status);
    return r.json();
  };
  async function history() {
    if (demo || Date.now() - historyAt < 3600000) return;
    historyAt = Date.now();
    // Sequential reads avoid bursting the public endpoint.
    for (const sym of STOCKS) {
      try {
        const h = await hl({ type: 'fundingHistory', coin: `${dex}:${sym}`, startTime: Date.now() - 7 * 86400000 });
        if (Array.isArray(h) && h.length) apr7[sym] = h.reduce((a, x) => a + Number(x.fundingRate), 0) / h.length * 8760;
      } catch { /* Current rates remain available when history is unavailable. */ }
    }
  }
  async function refresh() {
    if (pending) return pending;
    if (Date.now() - lastAttempt < 3000) return;
    lastAttempt = Date.now();
    const task = (async () => {
      try {
        let rows;
        if (demo) rows = snapshot;
        else {
          const [meta, ctxs] = await hl({ type: 'metaAndAssetCtxs', dex });
          rows = meta.universe.flatMap((u, i) => {
            const sym = u.name.split(':').pop(), c = ctxs[i];
            if (u.isDelisted || !STOCKS.includes(sym) || !c) return [];
            const oracle = Number(c.oraclePx), mark = Number(c.markPx), funding = Number(c.funding);
            if (!(oracle > 0) || !(mark > 0) || !Number.isFinite(funding)) return [];
            return [{ sym, oracle, mark, funding, premium: +c.premium || 0, maxLev: u.maxLeverage, vol24: +c.dayNtlVlm, oi: +c.openInterest * mark, prev: +c.prevDayPx, apr7: apr7[sym] }];
          });
          if (!rows.length) throw new Error('No supported equity markets in the feed');
        }
        const before = structuredClone(db);
        try { eng.mark(rows); persist(); }
        catch (error) { db = before; eng = createEngine(db); throw error; }
        lastOk = Date.now();
        lastError = null;
        void history();
      } catch (error) {
        lastError = error.message;
        console.warn('[delta] Market refresh failed:', error.message);
      }
    })();
    pending = task;
    try { await task; } finally { pending = null; }
  }
  const live = () => !demo && lastOk > 0 && Date.now() - lastOk < 30000;
  const status = () => ({ live: live(), demo, lastPrice: lastOk, source: demo ? 'Offline simulation · captured market prices' : `Hyperliquid · ${dex}`, stale: !demo && !live(), storage: serverless ? 'ephemeral' : 'file' });
  const configuredMint = process.env.VTR_MINT || process.env.DELTA_MINT || '0xEc282341a90D1FdDb5C2d141FC21D1F0e8A139D3';
  const get = (name) => {
    switch (name) {
      case 'config': return { token: 'VTR', name: 'Vortra', project: 'VORTRA', website: 'https://vortra.xyz', logo: process.env.NEXT_PUBLIC_VORTRA_LOGO || '/brand/vortra.png', tokenImage: '/brand/vortra.png', mint: /^0x[\da-f]{40}$/i.test(configuredMint) ? configuredMint : '', x: 'https://x.com/VortraFi', gh: '', chain: { name: 'Elysium', chainId: +(process.env.CHAIN_ID || 99901), rpc: process.env.RPC_URL || 'https://rpc.elysium.kinetiq.xyz', explorer: process.env.EXPLORER || 'https://elysium.kinetiq.xyz/explorer', currency: 'HYPE' }, seed: C.SEED_USDC, params: C, ...status() };
      case 'markets': return eng.markets();
      case 'pools': return eng.pools();
      case 'vault': return { ...eng.vaultView(), ...status() };
      case 'positions': return { positions: eng.positions(), orders: eng.orders() };
      case 'stats': return { ...eng.stats(), ...status() };
      case 'feed': return eng.feed().slice(0, 40);
      default: return null;
    }
  };
  const post = (name, d) => {
    if (!isWallet(d.wallet)) return { error: 'Connect a valid wallet address first.' };
    // Reading an account does not spend funds, and works during feed outages.
    if ((name !== 'account' || d.checkTrade !== undefined) && !demo && !live()) return { error: 'Market feed is stale. Trading is paused until fresh Hyperliquid prices arrive.' };
    const actions = {
      account: () => eng.account(d.wallet),
      swap: () => eng.swap(d.wallet, d.sym, d.side, d.amount),
      'lp/add': () => eng.addLiquidity(d.wallet, d.sym, d.usdc),
      'lp/remove': () => eng.removeLiquidity(d.wallet, d.sym, d.pct),
      'vault/deposit': () => eng.vaultDeposit(d.wallet, d.usdc),
      'vault/withdraw': () => eng.vaultWithdraw(d.wallet, d.pct),
      'ftoken/buy': () => eng.fBuy(d.wallet, d.sym, d.usdc),
      'ftoken/sell': () => eng.fSell(d.wallet, d.sym, d.pct),
      'rateswap/open': () => eng.swapOpen(d.wallet, d.sym, d.side, d.notional, d.margin),
      'rateswap/close': () => eng.swapClose(d.wallet, d.id),
      'option/buy': () => eng.optBuy(d.wallet, d.sym, d.kind, d.notional, d.strike),
      'option/close': () => eng.optClose(d.wallet, d.id),
      'pos/open': () => eng.posOpen(d.wallet, d.sym, d.side, d.sizeUsd, d.lev),
      'pos/redeem': () => eng.posRedeem(d.wallet, d.id, d.pct),
      'pos/transfer': () => eng.posTransfer(d.wallet, d.id, d.to, d.shares),
      'pos/list': () => eng.posList(d.wallet, d.id, d.shares, d.px),
      'pos/cancel': () => eng.posCancel(d.wallet, d.id),
      'pos/buy': () => eng.posBuy(d.wallet, d.id),
    };
    if (name === 'trade/check' || (name === 'account' && d.checkTrade !== undefined)) {
      const action = name === 'trade/check' ? d.action : d.checkTrade;
      if (action === 'account' || !Object.hasOwn(actions, action)) return { error: 'Unknown trading action.' };
      return eng.checkBalance(action, d);
    }
    if (!Object.hasOwn(actions, name)) return null;
    if (name !== 'account') {
      const balance = eng.checkBalance(name, d);
      if (balance.error) return balance;
    }
    const before = structuredClone(db);
    try {
      const result = actions[name]();
      if (result.error) { db = before; eng = createEngine(db); return result; }
      const response = name === 'account' ? result : { ...result, account: eng.account(d.wallet) };
      persist();
      return response;
    } catch (error) { db = before; eng = createEngine(db); throw error; }
  };
  return { refresh, get, post };
}

module.exports = globalThis[KEY] || (globalThis[KEY] = createRuntime());
