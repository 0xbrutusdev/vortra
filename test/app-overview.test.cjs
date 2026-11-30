const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');

function fixture(){
  const nodes=new Map();
  const $=id=>{if(!nodes.has(id))nodes.set(id,{value:'',innerHTML:'',textContent:''});return nodes.get(id);};
  const responses={
    '/api/markets':[
      {sym:'TSLA',oracle:400,mark:401,basisBps:25,apr:-0.03,oi:500},
      {sym:'NVDA',oracle:150,mark:151,basisBps:66,apr:0.1,oi:1000},
    ],
    '/api/stats':{tvl:100000,hedged:90000,fees:10,live:true},
    '/api/feed':[{t:Date.now(),sym:'<stock>',text:'<unsafe>',usd:10}],
  };
  let account;
  const context=vm.createContext({$,chrome(){},connect(){},onAccount:f=>account=f,setInterval(){},createPageLoader:()=>({run(){}}),api:async u=>responses[u],usd:x=>'$'+x,n:String,pct:x=>(x*100).toFixed(2)+'%',sgn:(x,f)=>f(x),ago:()=>1,esc:s=>String(s).replaceAll('<','&lt;').replaceAll('>','&gt;'),encodeURIComponent});
  $('overview-sort').value='oi';
  vm.runInContext(fs.readFileSync('public/scripts/app.js','utf8'),context);
  return {$,context,responses,account:a=>account(a)};
}

test('overview loads actual markets, supports filtering/sorting, and escapes activity text',async()=>{
  const f=fixture();
  assert.equal(await f.context.loadOverview(),true);
  assert.ok(f.$('overview-board').innerHTML.indexOf('NVDA')<f.$('overview-board').innerHTML.indexOf('TSLA'));
  assert.match(f.$('overview-funding').innerHTML,/class="negative"/);
  assert.doesNotMatch(f.$('overview-activity').innerHTML,/<unsafe>/);
  assert.match(f.$('overview-activity').innerHTML,/&lt;unsafe&gt;/);
  f.$('overview-search').value='tsla';f.$('overview-search').oninput();
  assert.match(f.$('overview-board').innerHTML,/market=TSLA/);
  assert.doesNotMatch(f.$('overview-board').innerHTML,/NVDA/);
  f.$('overview-search').value='missing';f.$('overview-search').oninput();
  assert.match(f.$('overview-board').innerHTML,/No markets match/);
  f.$('overview-search').value='';f.$('overview-sort').value='apr';f.$('overview-sort').onchange();
  assert.ok(f.$('overview-board').innerHTML.indexOf('NVDA')<f.$('overview-board').innerHTML.indexOf('TSLA'));
});

test('overview keeps prior data on request failure and updates connected balances',async()=>{
  const f=fixture();
  await f.context.loadOverview();const before=f.$('overview-board').innerHTML;
  f.responses['/api/markets']={error:'Unavailable'};
  assert.equal(await f.context.loadOverview(),false);
  assert.equal(f.$('overview-board').innerHTML,before);
  f.account({usdc:10000,equity:10500,lps:[{}],positions:[{},{}]});
  assert.equal(f.$('overview-connect').textContent,'Manage wallet');
  assert.match(f.$('overview-account').innerHTML,/\$10500/);
  assert.match(f.$('overview-account').innerHTML,/Position holdings<\/span><b>2<\/b>/);
});
