export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
const ease = (v: number) => { const t = clamp(v); return t * t * (3 - 2 * t); };
export function coreState(progress: number) {
  const p = clamp(progress);
  const envelope = (start: number, peak: number, end: number) => p < peak ? ease((p - start) / (peak - start)) : 1 - ease((p - peak) / (end - peak));
  return {
    hedge: envelope(.13, .25, .39),
    basis: envelope(.32, .45, .59),
    funding: envelope(.52, .65, .79),
    modular: envelope(.72, .83, .98),
    rotation: Math.sin(p * Math.PI) * .28,
    stage: p < .15 ? 0 : p < .35 ? 1 : p < .55 ? 2 : p < .75 ? 3 : p < .9 ? 4 : 5,
  };
}

/** Restrained dolly/orbit with identical start/end framing. No camera roll. */
export function cameraPose(progress: number) {
  const s=coreState(progress);
  return { x: Math.sin(clamp(progress)*Math.PI*2)*.12, y:.1+s.basis*.08, z:8.1+s.modular*.3-s.funding*.12 };
}
