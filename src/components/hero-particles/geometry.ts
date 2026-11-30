export type Point3 = [number,number,number];
export type ParticleData = {count:number;positions:Float32Array;params:Float32Array;colors:Float32Array;scatter:Float32Array;seeds:Float32Array;sizes:Float32Array};
export type ParticleProfile = 'desktop'|'mobile'|'fallback';
const TAU=Math.PI*2;
export const unit=(value:number)=>Math.max(0,Math.min(1,Number.isFinite(value)?value:0));
const fract=(value:number)=>value-Math.floor(value);
function randomSource(seed:number){let state=seed>>>0;return ()=>{state+=0x6d2b79f5;let value=state;value=Math.imul(value^(value>>>15),value|1);value^=value+Math.imul(value^(value>>>7),value|61);return ((value^(value>>>14))>>>0)/4294967296;};}

/** Four rounded, swept blades, a central sphere and a fine orbital ring. */
export function sampleSurface(u:number,v:number,blade:number,type:number,out:Point3=[0,0,0]):Point3{
  if(type===0){
    u=.001+unit(u)*.998;
    const angle=-.55+u*1.9,radius=.48+u*1.27,width=.015+Math.pow(Math.sin(Math.PI*u),.8)*.42;
    const section=Math.cos(v)*width,x=Math.cos(angle)*(radius+section),y=Math.sin(angle)*(radius+section),quarter=blade*Math.PI/2;
    out[0]=x*Math.cos(quarter)-y*Math.sin(quarter);out[1]=x*Math.sin(quarter)+y*Math.cos(quarter);
    out[2]=Math.sin(v)*(.025+.1*Math.sin(Math.PI*u))+Math.sin(u*Math.PI*1.3)*.28;
  }else if(type===1){
    const y=1-2*unit(u),r=Math.sqrt(Math.max(0,1-y*y));out[0]=.29*r*Math.cos(v);out[1]=.29*y;out[2]=.29*r*Math.sin(v);
  }else{
    const angle=u*TAU,radius=.49+.018*Math.cos(v);out[0]=radius*Math.cos(angle);out[1]=radius*Math.sin(angle);out[2]=.018*Math.sin(v)+.04;
  }
  return out;
}

export function createParticleData(profile:ParticleProfile='desktop',seed=711):ParticleData{
  const budget=profile==='desktop'?[2000,640,320,280]:profile==='mobile'?[800,320,160,160]:[400,220,120,100];
  const count=budget[0]*4+budget[1]+budget[2]+budget[3],positions=new Float32Array(count*3),params=new Float32Array(count*4),colors=new Float32Array(count*3),scatter=new Float32Array(count*3),seeds=new Float32Array(count),sizes=new Float32Array(count);
  const random=randomSource(seed),point:Point3=[0,0,0];
  const palette=[[.74,.84,.80],[.19,.54,.40],[.57,.82,.71],[.32,.68,.52],[.68,.82,.75],[.79,.89,.84],[.28,.39,.33]];
  let index=0;
  const add=(type:number,blade:number)=>{
    const u=random(),v=random()*TAU,s=random(),angle=random()*TAU,y=random()*2-1,r=Math.sqrt(1-y*y),radius=2.7+random()*2.2;
    const offset=index*3;scatter.set([Math.cos(angle)*r*radius,y*radius,Math.sin(angle)*r*radius*.65],offset);
    sampleSurface(u,v,blade,type,point);positions.set(type===3?scatter.subarray(offset,offset+3):point,offset);
    params.set([u,v,blade,type],index*4);seeds[index]=s;sizes[index]=(type===3?.45:.7)+random()*(type===3?.4:.8);
    const color=palette[type===0?blade:type===1?4:type===2?5:6];colors.set(color.map(channel=>channel*(.8+.2*s)),offset);index++;
  };
  for(let blade=0;blade<4;blade++)for(let i=0;i<budget[0];i++)add(0,blade);
  for(let type=1;type<4;type++)for(let i=0;i<budget[type];i++)add(type,0);
  return {count,positions,params,colors,scatter,seeds,sizes};
}

/** The CPU fallback uses the same surface motion and assembly timing as the GPU shader. */
export function particlePosition(data:ParticleData,index:number,time:number,scroll=0,reduced=false,out:Point3=[0,0,0]):Point3{
  time=reduced?0:Math.max(0,Number.isFinite(time)?time:0);scroll=reduced?0:unit(scroll);
  const attribute=index*4,offset=index*3,type=data.params[attribute+3],seed=data.seeds[index];
  if(type===3){
    out[0]=data.scatter[offset]+Math.sin(time*.12+seed*TAU)*.12;out[1]=data.scatter[offset+1]+Math.cos(time*.1+seed*TAU)*.12;out[2]=data.scatter[offset+2];return out;
  }
  let u=data.params[attribute],v=data.params[attribute+1];
  if(!reduced){if(type===0){u=fract(u+time*(.023+seed*.009));v+=time*.08;}else if(type===1)v+=time*.13;else u=fract(u+time*.025);}
  sampleSurface(u,v,data.params[attribute+2],type,out);
  const blend=unit((time-seed*.36)/(1.8+seed*.29)),assembly=reduced?1:blend*blend*(3-2*blend);
  const drift=reduced?0:Math.sin(time*.7+seed*TAU)*.018;
  for(let axis=0;axis<3;axis++)out[axis]=data.scatter[offset+axis]*(1-assembly)+out[axis]*assembly+data.scatter[offset+axis]*(scroll*.35+drift);
  return out;
}

export function cloudPose(time:number,reduced=false){
  time=reduced?0:Math.max(0,Number.isFinite(time)?time:0);
  return {x:-.16+(reduced?0:Math.sin(time*.13)*.045),y:.22+(reduced?0:Math.sin(time*.16)*.32),z:-.15+(reduced?0:time*.035),bob:reduced?0:Math.sin(time*.25)*.04};
}
