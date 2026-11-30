import { BufferAttribute, BufferGeometry, Float32BufferAttribute } from 'three';

/** Compare against the last applied value so arbitrarily slow scrolling accumulates. */
export function applyBladeMorph(shape: { geometry: BufferGeometry; base: Float32Array; parallel: Float32Array; appliedMorph: number }, amount: number) {
  if (Math.abs(shape.appliedMorph - amount) < .001 && amount !== 0 && amount !== 1) return false;
  if (shape.appliedMorph === amount) return false;
  const attr = shape.geometry.getAttribute('position') as BufferAttribute;
  const data = attr.array as Float32Array;
  if (amount === 0 || amount === 1) data.set(amount === 0 ? shape.base : shape.parallel);
  else for(let i=0;i<data.length;i++) data[i]=shape.base[i]+(shape.parallel[i]-shape.base[i])*amount;
  attr.needsUpdate = true;
  shape.geometry.computeVertexNormals();
  shape.geometry.computeBoundingSphere();
  shape.appliedMorph = amount;
  return true;
}

/** A closed, rounded ribbon with a spiral centerline and an elliptical section. */
export function bladeGeometry(longitudinal = 64, radial = 16) {
  const positions: number[] = [], parallel: number[] = [], indices: number[] = [];
  for (let i = 0; i <= longitudinal; i++) {
    const u = i / longitudinal;
    // Broad swept faces echo the supplied four-swipe emblem, with real depth.
    const angle = -.55 + u * 1.9;
    const radius = .48 + u * 1.27;
    const width = .015 + Math.pow(Math.sin(Math.PI * u), .8) * .42;
    const thickness = .025 + .1 * Math.sin(Math.PI * u);
    for (let j = 0; j <= radial; j++) {
      const v = j / radial * Math.PI * 2;
      const w = Math.cos(v) * width;
      const z = Math.sin(v) * thickness + Math.sin(u * Math.PI * 1.3) * .28;
      positions.push(Math.cos(angle) * (radius + w), Math.sin(angle) * (radius + w), z);
      parallel.push(.45 + u * 1.65, Math.cos(v) * width, Math.sin(v) * thickness + Math.sin(u * Math.PI) * .24);
      if (i < longitudinal && j < radial) {
        const a = i * (radial + 1) + j, b = a + radial + 1;
        indices.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
  }
  // Close the rounded ends rather than leaving open ribbon cross-sections.
  for (const end of [0, longitudinal]) {
    const center = positions.length / 3;
    const offset = end * (radial + 1) * 3;
    for (const [source, destination] of [[positions, positions], [parallel, parallel]]) {
      const sum = [0,0,0];
      for (let j=0;j<radial;j++) for(let k=0;k<3;k++) sum[k] += source[offset+j*3+k]/radial;
      destination.push(...sum);
    }
    for(let j=0;j<radial;j++) {
      const a = end * (radial + 1) + j;
      indices.push(...(end === 0 ? [center,a+1,a] : [center,a,a+1]));
    }
  }
  const geo = new BufferGeometry();
  geo.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return { geometry: geo, base: new Float32Array(positions), parallel: new Float32Array(parallel) };
}
