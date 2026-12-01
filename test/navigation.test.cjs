const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');

function fixture(){
  const requests=[],intervals=[],elements=[];
  const button={setAttribute(){},focus(){}};
  const wallet={};
  const element=()=>({className:'',innerHTML:'',setAttribute(){},querySelector:()=>button,querySelectorAll:()=>[],addEventListener(){}});
  const document={createElement:()=>{const el=element();elements.push(el);return el;},body:{prepend(){},append(){}},querySelectorAll:()=>[],getElementById:id=>id==='wbtn'?wallet:null};
  const context=vm.createContext({document,localStorage:{getItem:()=> '0x'+'a'.repeat(40)},setTimeout,clearTimeout,AbortController,setInterval:fn=>intervals.push(fn),fetch:async(url,options)=>{
    requests.push({url,method:options.method||'GET'});
    return {ok:true,json:async()=>url==='/api/account'?{wallet:'0x'+'a'.repeat(40),usdc:10000}:url==='/api/stats'?{live:true}:{}};
  }});
  vm.runInContext(fs.readFileSync('public/scripts/common.js','utf8'),context);
  return {context,requests,intervals,elements,wallet};
}

test('public pages open the app without requesting an existing wallet account',async()=>{
  for(const path of ['/','/docs']){
    const f=fixture();
    const html=f.context.headerMarkup(path);
    assert.match(html,/href="\/hooks">Open App/);
    assert.doesNotMatch(html,/id="wbtn"|id="navh"|class="pill"|GitHub/);
    assert.match(html,/href="\/#roadmap"/);
    assert.doesNotMatch(html,/href="\/vault"/);
    f.context.chrome(path);
    await new Promise(setImmediate);
    assert.deepEqual(f.requests.map(r=>r.url),['/api/config']);
    assert.equal(f.intervals.length,0);
    assert.ok(!f.elements.some(el=>el.className==='source-notice'));
  }
});

test('every application route exposes wallet connection and product navigation',async()=>{
  for(const path of ['/hooks','/vault','/rates','/positions']){
    const f=fixture();
    const html=f.context.headerMarkup(path);
    assert.match(html,/id="wbtn"/);
    assert.match(html,/Connect wallet/);
    for(const route of ['/hooks','/vault','/rates','/positions','/docs'])assert.ok(html.includes(`href="${route}"`));
    assert.doesNotMatch(html,/Overview|href="\/app"/);
    assert.doesNotMatch(html,/id="navh"|class="pill"|GitHub|href="\/#thesis"/);
    f.context.chrome(path);
    await new Promise(setImmediate);
    assert.ok(f.requests.some(r=>r.url==='/api/account'&&r.method==='POST'));
    assert.equal(f.intervals.length,1);
    assert.ok(!f.elements.some(el=>el.className==='source-notice'));
    assert.doesNotMatch(f.wallet.innerHTML,/wallet-balance|\$|10,000/);
    assert.match(f.wallet.innerHTML,/0xaaaa/);
    assert.ok(!f.requests.some(r=>r.url==='/api/stats'));
  }
});
