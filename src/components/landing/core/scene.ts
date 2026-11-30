import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { applyBladeMorph, bladeGeometry } from './geometry';
import { coreMaterials } from './materials';
import { cameraPose, clamp, coreState } from './timeline';
import { createFlow } from './flow';
import { createRendering } from './rendering';

export function mountCore(host: HTMLElement, onReady: () => void, onUnavailable: () => void) {
  const releases: (() => void)[] = [];
  const release = () => { for (const dispose of releases.splice(0).reverse()) { try { dispose(); } catch { /* Release remaining resources even after context loss. */ } } };
  try { initializeCore(host,onReady,onUnavailable,dispose=>releases.push(dispose)); }
  catch (error) { release(); throw error; }
  return release;
}

function initializeCore(host: HTMLElement, onReady: () => void, onUnavailable: () => void, own: (dispose: () => void) => void) {
  const mobile = matchMedia('(max-width: 760px)').matches;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const renderer = new THREE.WebGLRenderer({ antialias: !mobile, alpha: true, powerPreference: 'low-power' });
  own(() => { renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove(); });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobile ? 1.25 : 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;
  renderer.shadowMap.enabled = !mobile;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setClearColor(0xf5f7f6, 0);
  renderer.domElement.setAttribute('aria-hidden', 'true');
  host.append(renderer.domElement);

  const scene = new THREE.Scene();
  own(() => {
    const geometries = new Set<THREE.BufferGeometry>(), mats = new Set<THREE.Material>();
    scene.traverse(o => { if (o instanceof THREE.Mesh || o instanceof THREE.Points) { geometries.add(o.geometry); (Array.isArray(o.material) ? o.material : [o.material]).forEach((m: THREE.Material) => mats.add(m)); } });
    geometries.forEach(g=>g.dispose()); mats.forEach(m=>m.dispose());
  });
  const camera = new THREE.PerspectiveCamera(35, 1, .1, 30);
  camera.position.set(0, .1, 8.1);
  const pmrem = new THREE.PMREMGenerator(renderer);
  own(() => pmrem.dispose());
  const room = new RoomEnvironment();
  let roomDisposed = false;
  const disposeRoom = () => { if (!roomDisposed) { roomDisposed = true; room.dispose(); } };
  own(disposeRoom);
  const environment = pmrem.fromScene(room, .04);
  disposeRoom();
  own(() => environment.dispose());
  scene.environment = environment.texture;
  const root = new THREE.Group(); scene.add(root);
  const materials = coreMaterials();
  const blades = materials.map((material, i) => {
    const shape = bladeGeometry(mobile ? 32 : 64, mobile ? 10 : 16);
    const mesh = new THREE.Mesh(shape.geometry, material);
    mesh.rotation.z = i * Math.PI / 2;
    mesh.castShadow = true;
    root.add(mesh);
    return { ...shape, mesh, appliedMorph: 0 };
  });
  const core = new THREE.Mesh(new THREE.SphereGeometry(.3, mobile ? 24 : 48, 24), new THREE.MeshPhysicalMaterial({ color: '#c4ded5', metalness: 1, roughness: .15 }));
  core.castShadow = true; root.add(core);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.48, .025, 12, 80), materials[0]);
  ring.position.z = .05; root.add(ring);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.ShadowMaterial({ color: '#153b34', opacity: .12 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -2.25; floor.receiveShadow = true; scene.add(floor);
  const ambient = new THREE.HemisphereLight(0xffffff, 0x809b91, 2.5); scene.add(ambient);
  const key = new THREE.DirectionalLight(0xffffff, 4); key.position.set(-3, 5, 6); key.castShadow = !mobile; key.shadow.mapSize.set(1024, 1024); key.shadow.camera.far = 20; scene.add(key);
  own(() => key.shadow.dispose());
  const rim = new THREE.PointLight(0xb9f2dc, 18, 12); rim.position.set(3, 1, 3); scene.add(rim);
  const flow = createFlow(root, blades.map(b=>b.mesh), mobile);
  const rendering = createRendering(renderer,scene,camera,mobile);
  own(() => rendering.dispose());

  let frame = 0, disposed = false, visible = true, progress = 0, firstFrame = true;
  let last = 0, elapsed = 0, slowFrames = 0;
  const story = document.getElementById('v-story');
  const scroll = () => {
    if (story) {
      // Pin each transformation to the mechanism currently being described.
      const anchors = [...story.querySelectorAll<HTMLElement>('[data-core-stage]')].map(el => {
        const r = el.getBoundingClientRect();
        const key = Number(el.dataset.coreStage);
        const target = key === .65 ? .1 : [0, .25, .45, .65, .83, 1][key];
        return { y: r.top + r.height * .5, target };
      });
      if (anchors.length < 2) { progress = 0; requestFrame(); return; }
      const center = innerHeight * .5;
      const next = anchors.findIndex(a => a.y >= center);
      if (next === 0) progress = 0;
      else if (next < 0) progress = 1;
      else { const a = anchors[next - 1], b = anchors[next]; progress = a.target + (b.target - a.target) * clamp((center - a.y) / (b.y - a.y)); }
    }
    requestFrame();
  };
  const resize = () => { const r = host.getBoundingClientRect(); camera.aspect = r.width / Math.max(r.height, 1); camera.updateProjectionMatrix(); renderer.setSize(r.width, r.height, false); rendering.resize(r.width,r.height); scroll(); };

  function render(now: number) {
    try { draw(now); }
    catch { cancelAnimationFrame(frame); frame = 0; visible = false; onUnavailable(); }
  }
  function draw(now: number) {
    frame = 0;
    if (disposed || !visible || document.hidden) return;
    const dt = last ? Math.min((now - last) / 1000, .05) : .016; last = now;
    const state = coreState(motion.matches ? 0 : progress);
    if (!motion.matches) elapsed += dt;
    const time = motion.matches ? 0 : elapsed;
    root.rotation.set(-.18, .22, time * .025 + state.rotation);
    root.position.y = Math.sin(time * .6) * .035;
    const pose = cameraPose(motion.matches ? 0 : progress);
    camera.position.set(pose.x,pose.y,pose.z); camera.lookAt(0,.05,0);
    camera.updateMatrixWorld(); root.updateMatrixWorld(true);
    blades.forEach((b, i) => {
      const angle = i * Math.PI / 2, opposite = i % 2 === 0 ? 1 : -1;
      const separation = state.hedge * (i % 2 === 0 ? .4 : .08) * (1 + Math.sin(time*.45)*.04) + state.modular * .55 + state.funding * .12;
      b.mesh.position.set(Math.cos(angle) * separation, Math.sin(angle) * separation, state.modular * (i % 2 ? -.3 : .35));
      b.mesh.rotation.z = angle + state.hedge * opposite * (.1 + Math.sin(time*.45)*.09) + state.modular * opposite * .18;
      b.mesh.rotation.x = state.basis * opposite * .18;
      // Opposing blades straighten into parallel surfaces during the basis stage.
      if (i % 2 === 0) applyBladeMorph(b,state.basis);
      if (i % 2 === 0) b.mesh.position.y += state.basis * opposite * .4;
    });
    ring.scale.setScalar(1 + state.funding * .5);
    ring.rotation.z = time * .06 * state.funding;
    core.scale.setScalar(1 - state.funding * .18);
    flow.update(time,state.funding,state.basis);
    rendering.render();
    if (firstFrame) { firstFrame = false; onReady(); }
    if (dt > .021 && ++slowFrames === 90) rendering.lowerQuality();
    if (!motion.matches) requestFrame();
  }
  function requestFrame() { if (!frame && !disposed && visible && !document.hidden) frame = requestAnimationFrame(render); }
  const visibility = () => { last = 0; if (document.hidden) { cancelAnimationFrame(frame); frame = 0; } else requestFrame(); };
  const intersection = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; last = 0; if (!visible) { cancelAnimationFrame(frame); frame = 0; } else requestFrame(); }); intersection.observe(host);
  const size = new ResizeObserver(resize); size.observe(host);
  const contextLost = (e: Event) => { e.preventDefault(); cancelAnimationFrame(frame); frame = 0; visible = false; onUnavailable(); };
  renderer.domElement.addEventListener('webglcontextlost', contextLost);
  window.addEventListener('scroll', scroll, { passive: true });
  document.addEventListener('visibilitychange', visibility); motion.addEventListener('change', requestFrame);
  own(() => {
    disposed = true; cancelAnimationFrame(frame); intersection.disconnect(); size.disconnect();
    window.removeEventListener('scroll', scroll); document.removeEventListener('visibilitychange', visibility); motion.removeEventListener('change', requestFrame);
    renderer.domElement.removeEventListener('webglcontextlost', contextLost);
  });
  resize(); scroll();
}
