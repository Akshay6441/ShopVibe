import React, { useEffect, useRef, useState } from 'react';

// Original low-poly headset (scripts/make_headset_glb.py). Swap the file to change the model.
const MODEL_SRC = '/models/headset.glb';

/** 3D hero model that tilts toward the cursor. Falls back to `fallback` if 3D can't load. */
export default function HeadsetViewer({ fallback }) {
  const ref = useRef(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || failed) return undefined;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let target = { x: 0, y: 0 };
    let current = { x: 0, y: 0 };
    let frame;

    const onMove = (e) => {
      target = { x: e.clientX / window.innerWidth - 0.5, y: e.clientY / window.innerHeight - 0.5 };
    };
    const tick = () => {
      current.x += (target.x - current.x) * 0.05;
      current.y += (target.y - current.y) * 0.05;
      el.cameraOrbit = `${current.x * 50 + 25}deg ${82 + current.y * 20}deg 330%`;
      frame = requestAnimationFrame(tick);
    };
    const onError = () => setFailed(true);

    el.addEventListener('error', onError);
    if (!reduced) {
      window.addEventListener('mousemove', onMove);
      frame = requestAnimationFrame(tick);
    }
    return () => {
      el.removeEventListener('error', onError);
      window.removeEventListener('mousemove', onMove);
      cancelAnimationFrame(frame);
    };
  }, [failed]);

  if (failed || !window.customElements || !window.customElements.get('model-viewer')) {
    return fallback;
  }
  return (
    <model-viewer
      ref={ref}
      src={MODEL_SRC}
      alt="Rotating 3D headset"
      environment-image="neutral"
      exposure="1.3"
      shadow-intensity="0"
      interaction-prompt="none"
      disable-zoom
      camera-orbit="25deg 82deg 330%"
      style={{ width: '100%', height: '100%', outline: 'none', '--poster-color': 'transparent', '--progress-bar-color': 'transparent' }}
    />
  );
}
