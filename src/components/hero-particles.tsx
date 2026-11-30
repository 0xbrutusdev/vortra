'use client';
import { useEffect, useRef, useState } from 'react';
import type { ParticleRenderer } from './hero-particles/types';

export function HeroParticles(){
  const canvas=useRef<HTMLCanvasElement>(null);
  const [fallback,setFallback]=useState(false),[ready,setReady]=useState(false);
  useEffect(()=>{
    const element=canvas.current;if(!element)return;
    let cancelled=false,broken=false,visual:ParticleRenderer|undefined,frame=0,last=0,lastDraw=-Infinity,elapsed=0,visible=true,inHero=scrollY<innerHeight*1.05,first=true;
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    setReady(false);
    const active=()=>!cancelled&&!broken&&visible&&inHero&&!document.hidden;
    const request=()=>{if(!frame&&visual&&active())frame=requestAnimationFrame(draw);};
    const fail=()=>{broken=true;cancelAnimationFrame(frame);frame=0;if(!cancelled&&!fallback)setFallback(true);};
    function draw(now:number){
      frame=0;if(!visual||!active())return;
      elapsed+=last?Math.min((now-last)/1000,.05):0;last=now;
      if(visual.fps===60||motion.matches||now-lastDraw>=30){
        try{visual.render(elapsed,scrollY/Math.max(1,innerHeight),motion.matches);lastDraw=now;if(first){first=false;setReady(true);}}
        catch{fail();return;}
      }
      if(!motion.matches)request();
    }
    const resize=()=>{const bounds=element.getBoundingClientRect();const mobile=matchMedia('(max-width:760px)').matches;visual?.resize(bounds.width,bounds.height,Math.min(devicePixelRatio||1,mobile?1.25:1.6));update();};
    const update=()=>{inHero=scrollY<innerHeight*1.05;if(active())request();else{last=0;cancelAnimationFrame(frame);frame=0;}};
    const contextLost=(event:Event)=>{event.preventDefault();cancelAnimationFrame(frame);frame=0;fail();};
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update();});observer.observe(element);
    const size=new ResizeObserver(resize);size.observe(element);
    window.addEventListener('scroll',update,{passive:true});window.addEventListener('resize',resize);document.addEventListener('visibilitychange',update);motion.addEventListener('change',update);element.addEventListener('webglcontextlost',contextLost);
    void(async()=>{
      try{const module=fallback?await import('./hero-particles/fallback'):await import('./hero-particles/scene');if(cancelled)return;visual=module.createRenderer(element);resize();update();}
      catch{fail();}
    })();
    return()=>{cancelled=true;cancelAnimationFrame(frame);observer.disconnect();size.disconnect();window.removeEventListener('scroll',update);window.removeEventListener('resize',resize);document.removeEventListener('visibilitychange',update);motion.removeEventListener('change',update);element.removeEventListener('webglcontextlost',contextLost);visual?.dispose();};
  },[fallback]);
  return <canvas key={fallback?'cpu':'gpu'} id="field" ref={canvas} className={ready?'is-ready':''} role="img" aria-busy={!ready} aria-label="VORTRA's four-blade vortex formed by a moving three-dimensional point cloud"/>;
}
