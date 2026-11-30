import { cloudPose, createParticleData, particlePosition, unit, type Point3 } from './geometry';
import type { ParticleRenderer } from './types';

/** Perspective-projected versions of the same 3D surfaces for browsers without WebGL. */
export function createRenderer(canvas:HTMLCanvasElement):ParticleRenderer{
  const context=canvas.getContext('2d');if(!context)throw Error('Canvas unavailable');
  const data=createParticleData('fallback'),order=Array.from({length:data.count},(_,index)=>index),point:Point3=[0,0,0];
  const xs=new Float32Array(data.count),ys=new Float32Array(data.count),depths=new Float32Array(data.count),sizes=new Float32Array(data.count);
  const colors=Array.from({length:data.count},(_,index)=>{const i=index*3;return `rgb(${Math.round(Math.sqrt(data.colors[i])*255)},${Math.round(Math.sqrt(data.colors[i+1])*255)},${Math.round(Math.sqrt(data.colors[i+2])*255)})`;});
  let width=1,height=1,disposed=false;
  return {
    fps:30,
    resize(w,h,pixelRatio){width=Math.max(1,w);height=Math.max(1,h);canvas.width=Math.round(width*pixelRatio);canvas.height=Math.round(height*pixelRatio);context.setTransform(pixelRatio,0,0,pixelRatio,0,0);},
    render(time,scroll,reduced){
      if(disposed)return;
      const pose=cloudPose(time,reduced),cx=Math.cos(pose.x),sx=Math.sin(pose.x),cy=Math.cos(pose.y),sy=Math.sin(pose.y),cz=Math.cos(pose.z),sz=Math.sin(pose.z),focal=height/2/Math.tan(37*Math.PI/360);
      context.clearRect(0,0,width,height);context.globalCompositeOperation='lighter';
      for(let index=0;index<data.count;index++){
        particlePosition(data,index,time,scroll,reduced,point);
        const rx=point[0]*cz-point[1]*sz,ry=point[0]*sz+point[1]*cz,x=rx*cy+point[2]*sy,z=-rx*sy+point[2]*cy;
        const y=ry*cx-z*sx,rz=ry*sx+z*cx;
        const distance=Math.max(1,6.6-rz);depths[index]=rz;
        xs[index]=width/2+x*focal/distance;ys[index]=height/2-(y+pose.bob)*focal/distance;
        sizes[index]=Math.min(3,1.3*data.sizes[index]*6.6/distance);
      }
      order.sort((a,b)=>depths[a]-depths[b]);
      for(const index of order){
        if(xs[index]<-5||xs[index]>width+5||ys[index]<-5||ys[index]>height+5)continue;
        const seed=data.seeds[index],type=data.params[index*4+3];
        context.globalAlpha=(type===3?.18:.55)*(1-(reduced?0:unit(scroll))*.65)*(.85+.15*Math.sin((reduced?0:time)*.9+seed*31));context.fillStyle=colors[index];
        context.beginPath();context.arc(xs[index],ys[index],sizes[index],0,Math.PI*2);context.fill();
      }
      context.globalAlpha=1;context.globalCompositeOperation='source-over';
    },
    dispose(){disposed=true;context.clearRect(0,0,width,height);},
  };
}
