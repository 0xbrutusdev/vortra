'use client';
import { useEffect, useRef, useState } from 'react';

export function CoreExperience() {
  const host = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const element = host.current;
    if (!element) return;
    let cancelled = false;
    let dispose: (() => void) | undefined, retry: ReturnType<typeof setTimeout> | undefined, attempts = 0;
    const start = async () => {
      if (cancelled) return;
      setReady(false);
      setFailed(false);
      dispose?.(); dispose = undefined;
      element.querySelectorAll('canvas').forEach(canvas => canvas.remove());
      let unavailableHandled = false;
      const unavailable = () => {
        if (cancelled || unavailableHandled) return;
        unavailableHandled = true;
        setReady(false);
        if (attempts < 3) retry = setTimeout(start, attempts * 700);
        else setFailed(true);
      };
      try {
        attempts++;
        const { mountCore } = await import('./core/scene');
        if (cancelled) return;
        dispose = mountCore(element, () => { if (!cancelled) setReady(true); }, unavailable);
      } catch { unavailable(); }
    };
    // Start on mount, independent of pointer activity. The model's own observer
    // handles offscreen rendering. This also recovers from transient context loss.
    void start();
    return () => { cancelled = true; clearTimeout(retry); dispose?.(); };
  }, []);
  return <div className="v-core-column"><div className="v-core-sticky"><div className={`v-core-host ${ready ? 'is-ready' : ''}`} ref={host} role="img" aria-busy={!ready && !failed} aria-label={failed ? 'VORTRA 3D preview unavailable' : 'VORTRA’s four-part metallic vortex sculpture'} />{failed && <p className="v-core-unavailable" role="status">3D preview unavailable on this device.</p>}</div></div>;
}
