import { type Camera, type Scene, type WebGLRenderer } from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { SSAOPass } from 'three/addons/postprocessing/SSAOPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

/** Desktop contact occlusion; mobile and adaptive low quality use direct rendering. */
export function createRendering(renderer: WebGLRenderer, scene: Scene, camera: Camera, mobile: boolean) {
  // Keep alpha through the beauty/AO/output passes. A tone-mapped background
  // color produces a visible grey rectangle against the surrounding HTML.
  scene.background = null;
  renderer.setClearColor(0x000000, 0);
  let composer: EffectComposer | null = null;
  let ssao: SSAOPass | null = null;
  const disableOcclusion = () => {
    if (!composer) return;
    composer.passes.forEach(pass => pass.dispose());
    composer.dispose(); composer = null; ssao = null;
  };
  if (!mobile) {
    try {
      composer = new EffectComposer(renderer);
      composer.setPixelRatio(Math.min(renderer.getPixelRatio(), 1.25));
      composer.addPass(new RenderPass(scene, camera));
      ssao = new SSAOPass(scene, camera, 512, 512, 16);
      ssao.kernelRadius = .13;
      ssao.minDistance = .001;
      ssao.maxDistance = .025;
      composer.addPass(ssao);
      composer.addPass(new OutputPass());
    } catch { disableOcclusion(); }
  }
  return {
    resize(width: number, height: number) { composer?.setSize(width, height); },
    render() {
      if (!composer) { renderer.render(scene, camera); return; }
      try { composer.render(); }
      catch { disableOcclusion(); renderer.setRenderTarget(null); renderer.render(scene, camera); }
    },
    lowerQuality() { disableOcclusion(); renderer.setPixelRatio(1); renderer.shadowMap.enabled = false; },
    dispose: disableOcclusion,
  };
}
