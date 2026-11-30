import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import * as geometry from '../src/components/hero-particles/geometry.ts';
const {createParticleData,sampleSurface,particlePosition,cloudPose}=geometry;

test('particle buffers are finite, deterministic and scale down on mobile and canvas fallback',()=>{
  let previous=Infinity;
  for(const profile of ['desktop','mobile','fallback']){
    const data=createParticleData(profile),same=createParticleData(profile);
    assert.ok(data.count<previous);previous=data.count;
    assert.equal(data.positions.length,data.count*3);assert.equal(data.params.length,data.count*4);
    assert.equal(data.colors.length,data.count*3);assert.equal(data.seeds.length,data.count);
    for(const key of ['positions','params','colors','scatter','seeds','sizes']){
      assert.deepEqual(data[key],same[key]);assert.ok([...data[key]].every(Number.isFinite));
    }
    assert.ok([...data.colors].every(value=>value>=0&&value<=1));
    for(let i=0;i<data.count;i++)if(data.params[i*4+3]<3)assert.ok(Math.hypot(...data.positions.subarray(i*3,i*3+3))<2.1);
  }
});

test('the four swept blades have quarter-turn symmetry and genuine depth',()=>{
  for(const u of [0,.2,.5,.8,1])for(const v of [0,Math.PI/2,Math.PI,Math.PI*1.5]){
    const a=sampleSurface(u,v,0,0),b=sampleSurface(u,v,1,0);
    assert.ok(Math.abs(b[1]-a[0])<1e-10);
    assert.ok(Math.abs(b[0]+a[1])<1e-10);
    assert.equal(a[2],b[2]);
  }
  assert.notEqual(sampleSurface(.5,Math.PI/2,0,0)[2],sampleSurface(.5,Math.PI*1.5,0,0)[2]);
  assert.ok(Math.abs(Math.hypot(...sampleSurface(.3,.7,0,1))-.29)<1e-10);
});

test('scattered points gather into the model, then continue moving across its surfaces',()=>{
  const data=createParticleData('fallback');let loose=0,formed=0,moving=0,count=0;
  for(let i=0;i<data.count;i+=11){
    if(data.params[i*4+3]>2)continue;
    const first=particlePosition(data,i,0),next=particlePosition(data,i,3),later=particlePosition(data,i,3.8);
    loose+=Math.hypot(...first);formed+=Math.hypot(...next);count++;
    if(Math.hypot(...next.map((value,axis)=>value-later[axis]))>.005)moving++;
  }
  assert.ok(loose/count>formed/count*1.6,'Assembly must visibly gather the dispersed cloud');
  assert.ok(moving>count*.8,'Movement must happen inside the model, not just through group rotation');
});

test('reduced motion presents the complete stable model immediately',()=>{
  const data=createParticleData('fallback');
  for(let i=0;i<data.count;i+=13){
    assert.deepEqual(particlePosition(data,i,0,0,true),particlePosition(data,i,90,1,true));
    if(data.params[i*4+3]<3)assert.ok(Math.hypot(...particlePosition(data,i,0,0,true))<2.1);
  }
  assert.deepEqual(cloudPose(0,true),cloudPose(100,true));
});

test('canvas fallback draws depth-projected particles and releases drawing on disposal',()=>{
  const source=fs.readFileSync('src/components/hero-particles/fallback.ts','utf8');
  const code=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
  const module={exports:{}};vm.runInNewContext(code,{exports:module.exports,require:()=>geometry});
  let arcs=0,clears=0;
  const context={setTransform(){},clearRect(){clears++;},beginPath(){},fill(){},arc(x,y,r){assert.ok([x,y,r].every(Number.isFinite));assert.ok(r>0&&r<=3);arcs++;}};
  const canvas={width:0,height:0,getContext:()=>context};
  const renderer=module.exports.createRenderer(canvas);renderer.resize(800,600,1.5);
  assert.equal(canvas.width,1200);assert.equal(canvas.height,900);
  renderer.render(0,0,false);renderer.render(3,0,false);assert.ok(arcs>100);
  const before=arcs;renderer.dispose();renderer.render(4,0,false);assert.equal(arcs,before);assert.ok(clears>=3);
});
