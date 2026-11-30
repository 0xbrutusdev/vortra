import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {filterMarkets,positionPreview} from '../src/components/landing/markets/model.ts';

const markets=JSON.parse(fs.readFileSync(new URL('../src/lib/market-snapshot.json',import.meta.url),'utf8'));
test('market search matches company names and symbols without mutating source order',()=>{
 const order=markets.map(m=>m.sym);
 assert.deepEqual(filterMarkets(markets,'  nvidia ','all','volume',[]).map(m=>m.sym),['NVDA']);
 assert.deepEqual(filterMarkets(markets,'tsla','all','volume',[]).map(m=>m.sym),['TSLA']);
 assert.deepEqual(markets.map(m=>m.sym),order);
});
test('funding filters preserve negative rates and watchlists include only selected markets',()=>{
 const negative=filterMarkets(markets,'','negative','funding',[]);
 assert.ok(negative.length>0&&negative.every(m=>m.apr<0));
 const positive=filterMarkets(markets,'','positive','funding',[]);
 assert.ok(positive.every(m=>m.apr>0));
 assert.deepEqual(filterMarkets(markets,'','watchlist','volume',['TSLA']).map(m=>m.sym),['TSLA']);
 assert.equal(filterMarkets(markets,'','watchlist','volume',[]).length,0);
});
test('market sorts compare actual venue volume, funding and absolute basis',()=>{
 for(const sort of ['volume','funding','change','basis']){
  const rows=filterMarkets(markets,'','all',sort,[]);
  const value=m=>sort==='volume'?m.vol24:sort==='funding'?m.apr:sort==='change'?m.change:Math.abs(m.basisBps);
  assert.ok(rows.every((m,i)=>!i||value(rows[i-1])>=value(m)));
 }
});
test('position preview agrees with the existing margin, fee and funding formulas',()=>{
 const market=markets.find(m=>m.sym==='TSLA');
 const long=positionPreview(market,1000,5,'long',.0006);
 const short=positionPreview(market,1000,5,'short',.0006);
 assert.equal(long.margin,200);assert.equal(long.fee,.6);
 assert.equal(long.fundingPerDay,-1000*market.funding*24);
 assert.equal(short.fundingPerDay,-long.fundingPerDay);
 const negative=markets.find(m=>m.funding<0);
 assert.ok(positionPreview(negative,1000,5,'long').fundingPerDay>0);
});
test('preview limits prevent nonfinite, negative or unsupported exposure inputs',()=>{
 const market=markets.find(m=>m.sym==='NVDA');
 assert.equal(positionPreview(market,-1,5,'long').margin,0);
 assert.equal(positionPreview(market,Infinity,5,'long').margin,0);
 assert.equal(positionPreview(market,1000,1000,'long').leverage,market.maxLev);
 assert.equal(positionPreview(market,1000,NaN,'long').leverage,1);
 assert.ok(Number.isFinite(positionPreview(market,1000,0,'long').margin));
});
