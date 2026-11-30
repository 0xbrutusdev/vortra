import { BufferAttribute, BufferGeometry, CatmullRomCurve3, Group, Mesh, MeshBasicMaterial, Points, PointsMaterial, TubeGeometry, Vector3, type Object3D } from 'three';

export function fundingCurves() {
  const point = (r: number, a: number, z = .3) => new Vector3(Math.cos(a)*r, Math.sin(a)*r, z);
  return Array.from({ length: 4 }, (_,i) => {
    const a = i * Math.PI / 2;
    return new CatmullRomCurve3([
      point(.58,a), point(.9,a+.1,.38), point(1.38,a+.34,.42),
      point(1.35,a+1.1,.36), point(.85,a+1.47,.31), point(.58,a+Math.PI/2),
      point(.53,a+.8,.28),
    ], true, 'centripetal');
  });
}

export function createFlow(root: Object3D, blades: Object3D[], mobile: boolean) {
  const funding = new Group(); root.add(funding);
  const curves = fundingCurves();
  const fundingMaterial = new MeshBasicMaterial({ color: '#79d6bc', transparent: true, opacity: 0, depthWrite: false });
  curves.forEach(curve => funding.add(new Mesh(new TubeGeometry(curve, mobile ? 36 : 64, .009, 5, true), fundingMaterial)));
  const count = mobile ? 24 : 48;
  const geometry = new BufferGeometry();
  const positions = new Float32Array(count*3);
  geometry.setAttribute('position', new BufferAttribute(positions,3));
  const dots = new PointsMaterial({ color: '#246b59', size: .045, transparent: true, opacity: 0, depthWrite: false });
  funding.add(new Points(geometry,dots));

  const basisMaterial = new PointsMaterial({ color: '#153b34', size: .04, transparent: true, opacity: 0, depthWrite: false });
  const basis = [0,2].map(i => {
    const g = new BufferGeometry();
    const array = new Float32Array(12*3);
    g.setAttribute('position',new BufferAttribute(array,3));
    const points = new Points(g,basisMaterial); blades[i].add(points);
    return { geometry:g, array };
  });
  const sample = new Vector3();
  return {
    update(time: number, fundingWeight: number, basisWeight: number) {
      funding.visible = fundingWeight > .001;
      fundingMaterial.opacity = fundingWeight * .26;
      dots.opacity = fundingWeight * .9;
      if (funding.visible) {
        for(let i=0;i<count;i++) {
          const branch = i%4;
          curves[branch].getPointAt((Math.floor(i/4)/(count/4)+time*.065)%1,sample);
          sample.toArray(positions,i*3);
        }
        geometry.attributes.position.needsUpdate = true;
      }
      basisMaterial.opacity = basisWeight * .8;
      basis.forEach(({geometry:g,array},side) => {
        for(let i=0;i<12;i++) {
          const t=(i/12+time*.13)%1;
          // Opposing local coordinates keep the market streams parallel in world space.
          const u=side===0?t:1-t;
          array.set([.45+u*1.65,0,.15+Math.sin(u*Math.PI)*.24],i*3);
        }
        g.attributes.position.needsUpdate=true;
      });
    },
  };
}
