export type ParticleRenderer={
  fps:number;
  resize:(width:number,height:number,pixelRatio:number)=>void;
  render:(time:number,scroll:number,reduced:boolean)=>void;
  dispose:()=>void;
};
