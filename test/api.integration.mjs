import test from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';

const base = process.env.TEST_BASE_URL || 'http://127.0.0.1:3100';
// Successful trade flows require explicitly funded disposable ledger fixtures.
const wallet = process.env.TEST_FUNDED_WALLET || '0x' + randomBytes(20).toString('hex');
const other = process.env.TEST_FUNDED_OTHER || '0x' + randomBytes(20).toString('hex');
const fundedOnly = { skip: !process.env.TEST_FUNDED_WALLET };
const get = async path => { const r = await fetch(base + path); assert.equal(r.status, 200, path); return r.json(); };
const post = async (path, body, expected = 200) => {
  const r = await fetch(base + '/api/' + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ wallet, ...body }) });
  const data = await r.json(); assert.equal(r.status, expected, JSON.stringify(data)); return data;
};

test('Next pages, independent ledger, all product flows and API validation', async t => {
  const config = await get('/api/config');
  assert.equal(config.demo, true, 'Integration tests require a disposable DEMO_MODE=true server');
  assert.equal(config.project, 'VORTRA');
  assert.equal(config.token, 'VTR');
  assert.equal(config.name, 'Vortra');
  assert.equal(config.x, 'https://x.com/VortraFi');
  assert.equal(config.tokenImage, '/brand/vortra.png');
  assert.equal((await fetch(base + config.tokenImage)).headers.get('content-type'), 'image/png');
  await t.test('the app entry redirects to Hooks', async () => {
    const r = await fetch(base + '/app', { redirect: 'manual' });
    assert.equal(r.status, 307);
    assert.equal(r.headers.get('location'), '/hooks');
    const followed = await fetch(base + '/app');
    assert.equal(new URL(followed.url).pathname, '/hooks');
    assert.ok(!(await followed.text()).includes('overview-board'));
  });
  await t.test('six pages render their actual server-side content', async () => {
    for (const [path, text] of [['/','From stock tokens'],['/hooks','hedge themselves.'],['/vault','The whole basis trade,'],['/rates','Funding is a yield.'],['/positions','A perp position'],['/docs','How VORTRA']]) {
      const r = await fetch(base + path); assert.equal(r.status, 200); const html = await r.text();
      assert.ok(html.includes(text), path); assert.ok(html.includes('/_next/'), 'Next assets');
      assert.ok(!html.includes('DELTA'), 'Obsolete branding on ' + path);
      if(path==='/'){
        for(const section of ['top','thesis','products','roadmap','faq'])assert.ok(html.includes(`id="${section}"`),'Marketing section: '+section);
        for(const id of ['live','board','acts','bars','lsym'])assert.ok(!html.includes(`id="${id}"`),'Market data belongs in the app: '+id);
        assert.ok(html.includes('href="/hooks"'));
        assert.ok(html.includes('to a full derivatives book'));
        assert.ok(html.includes('on the perps.'));
        assert.ok(html.includes('$VTR'));
        const script=await fetch(base+'/scripts/landing.js');assert.equal(script.status,200);assert.ok((await script.text()).includes("chrome('/')"));
        assert.ok(html.includes('three-dimensional point cloud'),'The original hero includes the animated particle vortex');
        assert.ok(!html.includes('v-core-host'),'Custom 3D redesign is not part of the original fork baseline');
      }
      if(path==='/docs'){
        for(const id of ['docs-search','intro','quick-start','data','ledger','hook','vault','ftoken','swap','opt','pos','fees','api','risk'])assert.ok(html.includes(`id="${id}"`),'Documentation topic: '+id);
        assert.ok(html.includes('On this page'));
        assert.ok(html.includes('dNAV'));
        assert.ok(html.includes('GET /api/markets'));
      }
    }
  });
  await t.test('reads expose sixteen markets and fresh local pools', async () => {
    assert.equal((await get('/api/markets')).length, 16);
    assert.equal((await get('/api/pools')).length, 16);
    for (const path of ['vault','positions','stats','feed']) await get('/api/' + path);
    assert.equal(config.seed, 0);
    const freshWallet = '0x' + randomBytes(20).toString('hex');
    const a = await post('account', {wallet:freshWallet}); assert.equal(a.usdc, 0);
    assert.equal((await post('account', {wallet:freshWallet})).usdc, 0);
    const denied = await post('account', {wallet:freshWallet,checkTrade:'swap',sym:'TSLA',side:'buy',amount:1}, 400);
    assert.equal(denied.code, 'INSUFFICIENT_BALANCE');
    assert.equal((await post('swap', {wallet:freshWallet,sym:'TSLA',side:'buy',amount:1},400)).code,'INSUFFICIENT_BALANCE');
    assert.equal((await post('account', {wallet:freshWallet})).stocks.length, 0);
  });
  await t.test('buy and sell stock; add and remove liquidity', fundedOnly, async () => {
    const buy = await post('swap', { sym: 'TSLA', side: 'buy', amount: 100 }); assert.ok(buy.out > 0);
    assert.ok(buy.account.stocks.some(s => s.sym === 'TSLA'));
    await post('swap', { sym: 'TSLA', side: 'sell', amount: buy.out });
    const lp = await post('lp/add', { sym: 'TSLA', usdc: 100 }); assert.ok(lp.shares > 0);
    const rem = await post('lp/remove', { sym: 'TSLA', pct: 100 }); assert.ok(rem.usdc > 0);
  });
  await t.test('vault deposit and withdraw; funding token mint and redeem', fundedOnly, async () => {
    const dep = await post('vault/deposit', { usdc: 100 }); assert.ok(dep.shares > 0);
    const wd = await post('vault/withdraw', { pct: 100 }); assert.ok(wd.usdc > 0);
    const f = await post('ftoken/buy', { sym: 'TSLA', usdc: 100 }); assert.ok(f.account.ftokens.length);
    const red = await post('ftoken/sell', { sym: 'TSLA', pct: 100 }); assert.equal(red.account.ftokens.length, 0);
  });
  await t.test('rate swaps and funding options', fundedOnly, async () => {
    const s = await post('rateswap/open', { sym: 'TSLA', side: 'pay', notional: 1000 }); assert.ok(s.account.swaps.length);
    await post('rateswap/close', { id: s.account.swaps[0].id });
    const o = await post('option/buy', { sym: 'TSLA', kind: 'cap', notional: 1000, strike: 0.05 }); assert.ok(o.account.options.length);
    const early = await post('option/close', { id: o.account.options[0].id }, 400);
    assert.match(early.error, /nothing has built up/);
  });
  await t.test('position mint, listing cancellation, transfer, sale and redemption', {skip:!process.env.TEST_FUNDED_WALLET || !process.env.TEST_FUNDED_OTHER}, async () => {
    const p = await post('pos/open', { sym: 'TSLA', side: 'long', sizeUsd: 500, lev: 5 });
    const id = p.account.positions[0].id;
    const list = await post('pos/list', { id, shares: 10, px: 1 });
    await post('pos/cancel', { id: list.account.orders[0].id });
    await post('pos/transfer', { id, to: other, shares: 10 });
    const sale = await post('pos/list', { id, shares: 10, px: 1 });
    const bought = await post('pos/buy', { wallet: other, id: sale.account.orders[0].id }); assert.ok(bought.account.positions.length);
    await post('pos/redeem', { id, pct: 100 });
  });
  await t.test('bad amounts, wallets, JSON, oversized bodies and origins are rejected', async () => {
    const before = await post('account', {});
    await post('swap', { sym: 'TSLA', side: 'buy', amount: -5 }, 400);
    await post('account', { wallet: 'invalid' }, 400);
    const after = await post('account', {}); assert.equal(after.usdc, before.usdc);
    const invalid = await fetch(base + '/api/account', { method: 'POST', headers: { 'content-type':'application/json' }, body:'{' }); assert.equal(invalid.status, 400);
    const tooBig = await fetch(base + '/api/account', { method:'POST', headers:{'content-type':'application/json'}, body:JSON.stringify({ wallet, text:'a'.repeat(10001) }) }); assert.equal(tooBig.status, 413);
    const origin = await fetch(base + '/api/account', { method:'POST', headers:{'content-type':'application/json',origin:'https://example.com'}, body:JSON.stringify({wallet}) }); assert.equal(origin.status, 403);
    assert.equal((await fetch(base + '/api/not-found')).status, 404);
  });
});
