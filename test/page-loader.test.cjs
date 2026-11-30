const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');

// Test controller state transitions without a browser or a network dependency.
function fixture(){
  const panels=[];
  const element=()=>{const classes=new Set();return {children:[],hidden:false,disabled:false,textContent:'',attributes:{},classList:{add:c=>classes.add(c),remove:c=>classes.delete(c),contains:c=>classes.has(c)},setAttribute(k,v){this.attributes[k]=v;},append(...children){this.children.push(...children);}};};
  const go=element(),msg=element();
  const document={documentElement:{dataset:{}},createElement:element,querySelector:()=>({after:e=>panels.push(e)}),getElementById:id=>id==='go'?go:id==='msg'?msg:null};
  let writes=0;
  const context=vm.createContext({document,localStorage:{getItem:()=>null},fetch:async()=>{writes++;return{json:async()=>({})};}});
  vm.runInContext(fs.readFileSync('public/scripts/common.js','utf8'),context);
  return {context,document,go,msg,panels,writes:()=>writes};
}

test('page polling coalesces concurrent requests and unlocks trading only after data loads',async()=>{
  const f=fixture();let calls=0,resolve;
  const loader=f.context.createPageLoader(()=>{calls++;return new Promise(r=>resolve=r);},'vault data');
  assert.equal(f.go.disabled,true);
  assert.equal(f.panels[0].children[1].hidden,true);
  const first=loader.run(),second=loader.run();
  assert.equal(first,second);
  await Promise.resolve();
  assert.equal(calls,1);
  resolve(true);await first;
  assert.equal(f.go.disabled,false);
  assert.equal(f.document.documentElement.dataset.pageDataReady,'true');
  assert.equal(f.panels[0].hidden,true);
  assert.equal(f.panels[0].children[1].hidden,true);
});

test('initial failure exposes retry, blocks writes, and recovers without reloading the page',async()=>{
  const f=fixture();let available=false;
  const loader=f.context.createPageLoader(async()=>available,'pool data');
  await loader.run();
  const [text,retry]=f.panels[0].children;
  assert.match(text.textContent,/Unable to load pool data/);
  assert.equal(retry.hidden,false);
  assert.equal(retry.disabled,false);
  vm.runInContext("DW.addr='0x'+'a'.repeat(40)",f.context);
  assert.equal(await f.context.act('/api/swap',{},'done'),null);
  assert.equal(f.writes(),0);
  assert.match(f.msg.textContent,/Market data is unavailable/);
  available=true;const recovery=retry.onclick();
  assert.equal(retry.hidden,true,'Retry is hidden during recovery');
  assert.equal(retry.disabled,true);
  assert.equal(f.panels[0].classList.contains('has-error'),false);
  await recovery;
  assert.equal(f.go.disabled,false);
  assert.equal(f.panels[0].hidden,true);
  assert.equal(retry.hidden,true);
});

test('failed refresh labels retained values outdated and disables trading until recovery',async()=>{
  const f=fixture();let available=true;
  const loader=f.context.createPageLoader(()=>{if(!available)throw Error('offline');return true;},'positions');
  await loader.run();available=false;
  await loader.run();
  assert.match(f.panels[0].children[0].textContent,/Displayed values are outdated; trading is paused/);
  assert.equal(f.go.disabled,true);
  available=true;await loader.run();
  assert.equal(f.go.disabled,false);
});
