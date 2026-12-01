const test = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const { mkdtempSync, rmSync, writeFileSync } = require('node:fs');
const { tmpdir } = require('node:os');
const path = require('node:path');

function run(code, options = {}) {
  const dir = mkdtempSync(path.join(tmpdir(), 'delta-test-'));
  try {
    // Fund fixtures explicitly; the application never grants starter funds.
    writeFileSync(path.join(dir, 'ledger.json'), JSON.stringify({walletFundingVersion:1,wallets:Object.fromEntries(['a','b'].map(c => ['0x'+c.repeat(40),{usdc:10000,stock:{},f:{},since:Date.now()}]))}));
    const r = spawnSync(process.execPath, ['-e', code], {
      cwd: path.join(__dirname, '..'), encoding: 'utf8',
      env: { ...process.env, DEMO_MODE: 'true', DATA_PATH: path.join(dir, 'ledger.json'), ...options },
    });
    assert.equal(r.status, 0, r.stderr || r.stdout);
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

test('a committed trade survives runtime recreation', () => run(`
  (async () => {
    const assert = require('node:assert/strict');
    const runtime = require('./src/lib/runtime.cjs');
    const wallet = '0x'+'a'.repeat(40);
    await runtime.refresh();
    const trade = runtime.post('swap', { wallet, sym:'TSLA', side:'buy', amount:100 });
    assert.ok(trade.out > 0);
    delete require.cache[require.resolve('./src/lib/runtime.cjs')];
    delete globalThis[Symbol.for('vortra.next.runtime.v2')];
    const restored = require('./src/lib/runtime.cjs');
    assert.equal(restored.post('account', { wallet }).usdc, trade.account.usdc);
    assert.equal(restored.post('account', { wallet }).stocks[0].qty, trade.out);
  })().catch(e => {console.error(e);process.exitCode=1});
`));

test('all rejected trading actions leave persisted records and public views unchanged', () => run(`
  (async () => {
    const assert = require('node:assert/strict'), fs = require('node:fs');
    const now = Date.now(); Date.now = () => now;
    const wallet = '0x'+'a'.repeat(40), seller = '0x'+'b'.repeat(40);
    fs.writeFileSync(process.env.DATA_PATH, JSON.stringify({walletFundingVersion:1,wallets:{[wallet]:{usdc:0,stock:{},f:{},since:Date.now()},[seller]:{usdc:10000,stock:{},f:{},since:Date.now()}}}));
    const runtime = require('./src/lib/runtime.cjs');
    await runtime.refresh();
    const position = runtime.post('pos/open', {wallet:seller,sym:'TSLA',side:'long',sizeUsd:100,lev:5}).position;
    const order = runtime.post('pos/list', {wallet:seller,id:position.id,shares:1,px:1}).order;
    const cases = [
      ['swap',{sym:'TSLA',side:'buy',amount:1}], ['swap',{sym:'TSLA',side:'sell',amount:1}],
      ['lp/add',{sym:'TSLA',usdc:1}], ['lp/remove',{sym:'TSLA',pct:100}],
      ['vault/deposit',{usdc:1}], ['vault/withdraw',{pct:100}],
      ['ftoken/buy',{sym:'TSLA',usdc:1}], ['ftoken/sell',{sym:'TSLA',pct:100}],
      ['rateswap/open',{sym:'TSLA',side:'receive',notional:1000}],
      ['rateswap/open',{sym:'TSLA',side:'pay',notional:1000}],
      ['rateswap/close',{id:'missing'}],
      ['option/buy',{sym:'TSLA',kind:'cap',notional:1000,strike:0}],
      ['option/buy',{sym:'TSLA',kind:'floor',notional:1000,strike:100}],
      ['option/close',{id:'missing'}],
      ['pos/open',{sym:'TSLA',side:'long',sizeUsd:100,lev:5}],
      ['pos/open',{sym:'TSLA',side:'short',sizeUsd:100,lev:5}],
      ['pos/redeem',{id:position.id,pct:100}],
      ['pos/transfer',{id:position.id,to:seller,shares:1}],
      ['pos/list',{id:position.id,shares:1,px:1}],
      ['pos/cancel',{id:order.id}], ['pos/buy',{id:order.id}],
    ];
    const view = () => JSON.stringify(['stats','positions','pools','vault','feed'].map(k => runtime.get(k)));
    const before = fs.readFileSync(process.env.DATA_PATH,'utf8'), publicBefore = view();
    for (const [action,args] of cases) {
      const d = {wallet,...args};
      const checked = runtime.post('trade/check',{...d,action});
      if (!['rateswap/close','option/close','pos/cancel'].includes(action)) assert.equal(checked.code,'INSUFFICIENT_BALANCE',action);
      assert.deepEqual(runtime.post('account',{...d,checkTrade:action}),checked,'Account preflight must use the same balance checks');
      assert.equal(fs.readFileSync(process.env.DATA_PATH,'utf8'),before,'Preflight persisted records: '+action);
      assert.ok(runtime.post(action,d).error,action);
      assert.equal(fs.readFileSync(process.env.DATA_PATH,'utf8'),before,'Rejected trade persisted records: '+action);
      assert.equal(view(),publicBefore,'Rejected trade mutated state: '+action);
    }
    const freshWallet='0x'+'c'.repeat(40);
    assert.equal(runtime.post('vault/deposit',{wallet:freshWallet,usdc:10001}).code,'INSUFFICIENT_BALANCE');
    assert.equal(fs.readFileSync(process.env.DATA_PATH,'utf8'),before,'Rejected trade created a new wallet');
    assert.equal(runtime.post('trade/check',{wallet,action:'account'}).error,'Unknown trading action.');
    assert.equal(runtime.post('trade/check',{wallet,action:'toString'}).error,'Unknown trading action.');
  })().catch(e => {console.error(e);process.exitCode=1});
`));

test('Vercel preview persists fresh quotes in temporary storage and accumulates real vault history', () => run(`
  (async () => {
    const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os');
    const temporaryRoot=path.dirname(process.env.DATA_PATH);
    os.tmpdir=()=>temporaryRoot;
    process.env.DATA_PATH='preview/ledger.json';
    const rows=require('./src/lib/market-snapshot.json');
    let now=Date.now();Date.now=()=>now;
    globalThis.fetch=async (_url,init)=>{
      if(JSON.parse(init.body).type==='fundingHistory')return {ok:true,json:async()=>[]};
      return {ok:true,json:async()=>[{universe:rows.map(m=>({name:'xyz:'+m.sym,maxLeverage:m.maxLev}))},rows.map(m=>({oraclePx:m.oracle,markPx:m.mark,funding:m.funding,dayNtlVlm:m.vol24,openInterest:m.oi/m.mark,prevDayPx:m.oracle}))]};
    };
    const runtime=require('./src/lib/runtime.cjs');
    await runtime.refresh();
    const first=runtime.get('vault');
    assert.equal(first.live,true);
    assert.equal(first.storage,'ephemeral');
    assert.equal(first.history.length,1);
    assert.ok(fs.existsSync(path.join(temporaryRoot,'vortra','preview','ledger.json')));
    now+=61000;await runtime.refresh();
    const next=runtime.get('vault');
    assert.equal(next.live,true);
    assert.equal(next.history.length,2);
    assert.equal(next.history[1][0]-next.history[0][0],61000);
    assert.equal(next.history[1][1],next.nps);
  })().catch(e=>{console.error(e);process.exitCode=1});
`, {DEMO_MODE:'false',VERCEL:'1'}));

test('a failed disk commit rolls the in-memory trade back', () => run(`
  (async () => {
    const assert = require('node:assert/strict');
    const fs = require('node:fs');
    const runtime = require('./src/lib/runtime.cjs');
    await runtime.refresh();
    const wallet = '0x'+'b'.repeat(40);
    const before = runtime.post('account', {wallet});
    const rename = fs.renameSync;
    fs.renameSync = () => {throw Error('simulated disk failure')};
    assert.throws(() => runtime.post('swap', {wallet,sym:'TSLA',side:'buy',amount:100}), /disk failure/);
    fs.renameSync = rename;
    const after = runtime.post('account', {wallet});
    assert.equal(after.usdc, before.usdc);
    assert.deepEqual(after.stocks, before.stocks);
  })().catch(e => {console.error(e);process.exitCode=1});
`));

test('concurrent refreshes coalesce; stale live prices reject writes', () => run(`
  (async () => {
    const assert = require('node:assert/strict');
    const rows = require('./src/lib/market-snapshot.json');
    let now = Date.now(), count = 0, fail = false;
    Date.now = () => now;
    globalThis.fetch = async (_url, init) => {
      const body = JSON.parse(init.body);
      if (body.type === 'fundingHistory') return {ok:true,json:async()=>[]};
      count++;
      await new Promise(r => setTimeout(r,10));
      if(fail) throw Error('offline');
      return {ok:true,json:async()=>[{universe:rows.map(m=>({name:'xyz:'+m.sym,maxLeverage:m.maxLev}))},rows.map(m=>({oraclePx:m.oracle,markPx:m.mark,funding:m.funding,dayNtlVlm:m.vol24,openInterest:m.oi/m.mark,prevDayPx:m.oracle}))]};
    };
    const runtime = require('./src/lib/runtime.cjs');
    await Promise.all([runtime.refresh(),runtime.refresh(),runtime.refresh()]);
    assert.equal(count,1);
    assert.equal(runtime.get('stats').live,true);
    const wallet='0x'+'c'.repeat(40);
    runtime.post('account',{wallet});
    now += 31000; fail=true;
    await runtime.refresh();
    assert.equal(runtime.get('stats').live,false);
    assert.match(runtime.post('swap',{wallet,sym:'TSLA',side:'buy',amount:100}).error,/stale/);
    assert.equal(runtime.post('account',{wallet}).usdc,0);
  })().catch(e => {console.error(e);process.exitCode=1});
`, { DEMO_MODE: 'false' }));
