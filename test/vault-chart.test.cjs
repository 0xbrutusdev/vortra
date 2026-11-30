const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');

const source=fs.readFileSync('public/scripts/vault.js','utf8');
const chart=source.slice(source.indexOf('function chart('),source.indexOf('async function renderData('));
function render(history,available=true){
  const calls=[];
  const context=new Proxy({}, {set(target,key,value){target[key]=value;return true;},get(target,key){
    if(key==='measureText')return text=>({width:String(text).length*6});
    if(key==='createLinearGradient')return ()=>{calls.push(['gradient']);return {addColorStop(){}};};
    if(key in target)return target[key];
    return (...args)=>calls.push([key,...args]);
  }});
  const canvas={clientWidth:400,clientHeight:220,getContext:()=>available?context:null};
  const runtime=vm.createContext({$:()=>canvas,devicePixelRatio:1});
  vm.runInContext(chart,runtime);
  runtime.chart(history);
  return calls;
}

test('a single real vault price renders a labelled marker without inventing a trend',()=>{
  const calls=render([[1700000000000,1.000012]]);
  assert.equal(calls.filter(call=>call[0]==='arc').length,1);
  assert.ok(calls.some(call=>call[0]==='fillText'&&call[1]==='$1.000012'));
  assert.ok(!calls.some(call=>call[0]==='gradient'),'One sample must not become a fabricated area chart');
});

test('multiple prices use elapsed timestamps rather than evenly spaced sample indices',()=>{
  const calls=render([[1000,1],[2000,1.1],[11000,1.2]]);
  const line=calls.filter(call=>call[0]==='lineTo');
  assert.ok(line.some(call=>Math.abs(call[1]-105.4)<1e-8),'Second sample belongs 10% along the time axis');
  assert.ok(calls.some(call=>call[0]==='gradient'));
});

test('empty data and unavailable canvas contexts do not crash the vault controller',()=>{
  assert.doesNotThrow(()=>render([]));
  assert.doesNotThrow(()=>render([[1000,1]],false));
});
