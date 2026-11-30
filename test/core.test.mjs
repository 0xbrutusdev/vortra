import test from 'node:test';
import assert from 'node:assert/strict';
import { applyBladeMorph, bladeGeometry } from '../src/components/landing/core/geometry.ts';
import { cameraPose, coreState } from '../src/components/landing/core/timeline.ts';
import { fundingCurves } from '../src/components/landing/core/flow.ts';

test('desktop and mobile blades have finite positions, normals and valid triangles', () => {
  for (const [longitudinal, radial] of [[64,16],[32,10]]) {
    const { geometry, base, parallel } = bladeGeometry(longitudinal, radial);
    assert.equal(base.length, parallel.length);
    assert.ok([...base, ...parallel, ...geometry.getAttribute('normal').array].every(Number.isFinite));
    assert.ok([...geometry.index.array].every(i => i >= 0 && i < base.length / 3));
    assert.ok(geometry.boundingSphere.radius > 1);
    geometry.dispose();
  }
});

test('very slow scrolling applies cumulative morphs and restores the exact original mesh', () => {
  const shape={...bladeGeometry(12,8),appliedMorph:0};
  let updates=0;
  for(let i=0;i<=20000;i++) if(applyBladeMorph(shape,i/20000))updates++;
  assert.ok(updates>500, 'Slow changes must accumulate instead of being discarded every frame');
  assert.equal(shape.appliedMorph,1);
  assert.deepEqual(shape.geometry.attributes.position.array,shape.parallel);
  for(let i=20000;i>=0;i--)applyBladeMorph(shape,i/20000);
  assert.equal(shape.appliedMorph,0);
  assert.deepEqual(shape.geometry.attributes.position.array,shape.base);
  shape.geometry.dispose();
});

test('funding channels share junctions, close smoothly and contain finite flow samples', () => {
  const curves=fundingCurves();
  assert.equal(curves.length,4);
  curves.forEach((curve,i)=>{
    assert.ok(curve.points[5].distanceTo(curves[(i+1)%4].points[0])<1e-10);
    assert.ok(curve.getPointAt(0).distanceTo(curve.getPointAt(1))<1e-10);
    for(let n=0;n<=100;n++)assert.ok(curve.getPointAt(n/100).toArray().every(Number.isFinite));
  });
});

test('camera travel is bounded and returns to the assembled framing',()=>{
  for(let i=0;i<=1000;i++){
    const pose=cameraPose(i/1000);
    assert.ok(Math.abs(pose.x)<=.121);
    assert.ok(pose.y>=.1&&pose.y<=.181);
    assert.ok(pose.z>=7.97&&pose.z<=8.41);
  }
  const a=cameraPose(0),b=cameraPose(1);
  for(const key of ['x','y','z'])assert.ok(Math.abs(a[key]-b[key])<1e-10);
});

test('scroll states assemble at both ends and remain continuous and reversible', () => {
  for (const p of [0,1]) {
    const s = coreState(p);
    for (const k of ['hedge','basis','funding','modular']) assert.equal(s[k],0);
  }
  for (const [p, k] of [[.25,'hedge'],[.45,'basis'],[.65,'funding'],[.83,'modular']]) assert.equal(coreState(p)[k],1);
  const ascending = Array.from({length:1001}, (_,i) => coreState(i/1000));
  for (let i=1;i<ascending.length;i++) for(const key of ['hedge','basis','funding','modular']) assert.ok(Math.abs(ascending[i][key]-ascending[i-1][key])<.025);
  for (let i=1000;i>=0;i--) assert.deepEqual(coreState(i/1000),ascending[i]);
});
