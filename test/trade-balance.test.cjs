const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { createEngine, C } = require('../src/lib/engine.cjs');
const wallet = '0x' + 'a'.repeat(40), seller = '0x' + 'b'.repeat(40);

test('preflight uses actual spending requirements, including fees, premiums and leverage', () => {
  const db = {}, eng = createEngine(db);
  eng.mark([{ sym: 'TSLA', oracle: 400, mark: 400, funding: .0001, maxLev: 20 }]);
  const w = eng.W(wallet);
  const cases = [
    ['swap', { side: 'buy', amount: 100 }, 100],
    ['lp/add', { usdc: 100 }, 100], ['vault/deposit', { usdc: 100 }, 100],
    ['ftoken/buy', { usdc: 100 }, 100],
    ['rateswap/open', { side: 'pay', notional: 1000 }, 1000 * C.SWAP_MIN_MARGIN + 1000 * C.SWAP_FEE],
    ['rateswap/open', { side: 'receive', notional: 1000, margin: 100 }, 100 + 1000 * C.SWAP_FEE],
    ['pos/open', { sizeUsd: 1000, lev: 5 }, 1000 / 5 + 1000 * C.POS_FEE],
    ['pos/open', { sizeUsd: 1000, lev: 100 }, 1000 / 20 + 1000 * C.POS_FEE],
  ];
  for (const [action, args, cost] of cases) {
    w.usdc = cost - .000001;
    const d = { wallet, sym: 'TSLA', ...args }, before = structuredClone(db);
    const denied = eng.checkBalance(action, d);
    assert.equal(denied.code, 'INSUFFICIENT_BALANCE', action);
    assert.equal(denied.required, cost, action);
    assert.deepEqual(db, before, 'preflight must be read only');
    w.usdc = cost;
    assert.equal(eng.checkBalance(action, d).ok, true, action);
  }
  for (const kind of ['cap', 'floor']) {
    w.usdc = 0;
    const args = { wallet, sym: 'TSLA', kind, notional: 1000, strike: 87.6 };
    const denied = eng.checkBalance('option/buy', args);
    assert.ok(denied.required > .01);
    w.usdc = denied.required;
    assert.equal(eng.checkBalance('option/buy', args).ok, true);
    const bought = eng.optBuy(wallet, args.sym, kind, args.notional, args.strike);
    assert.equal(bought.option.premium, denied.required);
    assert.equal(w.usdc, 0);
  }
});

test('preflight checks asset holdings and permits exits with no USDC', () => {
  const db = {}, eng = createEngine(db);
  eng.mark([{ sym: 'TSLA', oracle: 400, mark: 400, funding: .0001, maxLev: 20 }]);
  eng.swap(wallet, 'TSLA', 'buy', 100);
  eng.addLiquidity(wallet, 'TSLA', 100);
  eng.vaultDeposit(wallet, 100);
  eng.fBuy(wallet, 'TSLA', 100);
  const p = eng.posOpen(wallet, 'TSLA', 'long', 100, 5).position;
  eng.W(wallet).usdc = 0;
  for (const [action, args] of [
    ['swap', { side: 'sell', amount: eng.W(wallet).stock.TSLA }],
    ['lp/remove', { pct: 100 }], ['vault/withdraw', { pct: 100 }],
    ['ftoken/sell', { pct: 100 }], ['pos/redeem', { id: p.id, pct: 100 }],
    ['pos/transfer', { id: p.id, shares: 1 }], ['pos/list', { id: p.id, shares: 1 }],
  ]) assert.equal(eng.checkBalance(action, { wallet, sym: 'TSLA', ...args }).ok, true, action);
  const empty = { wallet: seller, sym: 'TSLA', pct: 100, id: p.id, shares: 1, side: 'sell', amount: 1 };
  const before = structuredClone(db);
  for (const action of ['swap','lp/remove','vault/withdraw','ftoken/sell','pos/redeem','pos/transfer','pos/list'])
    assert.equal(eng.checkBalance(action, empty).code, 'INSUFFICIENT_BALANCE', action);
  assert.deepEqual(db, before, 'an unfunded preflight must not create an account');
});

function clientFixture(respond) {
  const requests = [], notices = [], messages = [], button = { disabled: false };
  const context = vm.createContext({
    document: { documentElement: { dataset: {} }, querySelectorAll: () => [button] },
    localStorage: { getItem: () => wallet }, setTimeout, clearTimeout, AbortController,
    fetch: async (url, init) => { const body = JSON.parse(init.body); requests.push({ url, body }); return { ok: true, json: async () => respond(url, body, context) }; },
    notice: m => notices.push(m), message: m => messages.push(m),
  });
  vm.runInContext(fs.readFileSync('public/scripts/common.js', 'utf8') + '\ntoast = notice; say = message;', context);
  return { context, requests, notices, messages, button };
}

test('insufficient preflight only notifies and never submits a trade', async () => {
  const f = clientFixture(() => ({ error: 'Insufficient balance: USDC.', code: 'INSUFFICIENT_BALANCE' }));
  assert.equal(await f.context.act('/api/rateswap/open', { notional: 1000 }, 'Created'), null);
  assert.deepEqual(f.requests.map(r => r.url), ['/api/trade/check']);
  assert.deepEqual(f.notices, ['Insufficient balance: USDC.']);
  assert.ok(!f.messages.includes('Created'));
  assert.equal(f.button.disabled, false);
});

test('server-side rejection after a successful preflight only notifies; wallet changes cancel submission', async () => {
  const f = clientFixture(url => url === '/api/trade/check' ? { ok: true } : { error: 'Insufficient balance: USDC.', code: 'INSUFFICIENT_BALANCE' });
  assert.equal(await f.context.act('/api/pos/buy', { id: 'o1' }, 'Bought'), null);
  assert.equal(f.notices.length, 1);
  assert.ok(!f.messages.includes('Bought'));
  assert.equal(f.button.disabled, false);
  const changed = clientFixture((_url, _body, context) => { vm.runInContext(`DW.addr='${seller}'`, context); return { ok: true }; });
  assert.equal(await changed.context.act('/api/ftoken/buy', { usdc: 10 }, 'Minted'), null);
  assert.equal(changed.requests.length, 1);
  assert.match(changed.messages.at(-1), /Wallet changed/);
});
