import * as THREE from 'three';
import { cloudPose, createParticleData, unit } from './geometry';
import { fragmentShader, vertexShader } from './shaders';
import type { ParticleRenderer } from './types';

export function createRenderer(canvas:HTMLCanvasElement):ParticleRenderer{
  let renderer:THREE.WebGLRenderer|undefined,geometry:THREE.BufferGeometry|undefined,material:THREE.ShaderMaterial|undefined;
  try{
    renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:false,powerPreference:'low-power'});
    renderer.setClearColor(0x000000,0);renderer.outputColorSpace=THREE.SRGBColorSpace;
    renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;
    renderer.debug.onShaderError=()=>{throw Error('Particle shader compilation failed');};
    const data=createParticleData(matchMedia('(max-width:760px)').matches?'mobile':'desktop');
    geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.BufferAttribute(data.positions,3));
    geometry.setAttribute('color',new THREE.BufferAttribute(data.colors,3));
    geometry.setAttribute('aParam',new THREE.BufferAttribute(data.params,4));
    geometry.setAttribute('aScatter',new THREE.BufferAttribute(data.scatter,3));
    geometry.setAttribute('aSeed',new THREE.BufferAttribute(data.seeds,1));
    geometry.setAttribute('aSize',new THREE.BufferAttribute(data.sizes,1));
    material=new THREE.ShaderMaterial({
      uniforms:{uTime:{value:0},uScroll:{value:0},uReduced:{value:0},uPixelRatio:{value:1}},
      vertexShader,fragmentShader,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    });
    const points=new THREE.Points(geometry,material);points.frustumCulled=false;
    const scene=new THREE.Scene();scene.add(points);
    const camera=new THREE.PerspectiveCamera(37,1,.1,30);camera.position.z=6.6;
    const gl=renderer,buffer=geometry,shader=material;
    let disposed=false;
    return {
      fps:60,
      resize(width,height,pixelRatio){
        if(disposed)return;
        gl.setPixelRatio(pixelRatio);gl.setSize(Math.max(1,width),Math.max(1,height),false);
        camera.aspect=Math.max(1,width)/Math.max(1,height);camera.updateProjectionMatrix();shader.uniforms.uPixelRatio.value=pixelRatio;
      },
      render(time,scroll,reduced){
        if(disposed)return;
        const pose=cloudPose(time,reduced);points.rotation.set(pose.x,pose.y,pose.z);points.position.y=pose.bob;
        shader.uniforms.uTime.value=reduced?0:time;shader.uniforms.uScroll.value=reduced?0:unit(scroll);shader.uniforms.uReduced.value=reduced?1:0;
        gl.render(scene,camera);
      },
      dispose(){if(disposed)return;disposed=true;buffer.dispose();shader.dispose();gl.dispose();gl.forceContextLoss();},
    };
  }catch(error){geometry?.dispose();material?.dispose();renderer?.dispose();renderer?.forceContextLoss();throw error;}
}
