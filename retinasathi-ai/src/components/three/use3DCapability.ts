'use client';

import { useSyncExternalStore } from 'react';

function subscribeReducedMotion(cb: () => void) {
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  mq.addEventListener?.('change', cb);
  return () => mq.removeEventListener?.('change', cb);
}

function getReducedMotionSnapshot() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function getServerSnapshot() {
  return false;
}

let cachedWebGL: boolean | null = null;
function hasWebGLSupport() {
  if (cachedWebGL !== null) return cachedWebGL;
  try {
    const canvas = document.createElement('canvas');
    cachedWebGL = Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    cachedWebGL = false;
  }
  return cachedWebGL;
}

function getCanRender3DSnapshot() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
  const saveData = Boolean(nav.connection?.saveData);
  return hasWebGLSupport() && !reduced && !saveData;
}

export function use3DCapability() {
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getServerSnapshot
  );
  const canRender3D = useSyncExternalStore(
    subscribeReducedMotion,
    getCanRender3DSnapshot,
    getServerSnapshot
  );

  return { canRender3D, reducedMotion };
}
