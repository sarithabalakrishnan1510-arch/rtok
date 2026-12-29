'use client';
import { useEffect } from 'react';
import { unlock, chime } from '../lib/chime';
export default function Ring() {
  useEffect(() => {
    const msg = (e) => { if (e.data === 'rtok-ring') e.ports[0]?.postMessage(chime()); };
    addEventListener('pointerdown', unlock);
    navigator.serviceWorker?.addEventListener('message', msg);
    navigator.serviceWorker?.startMessages();
    return () => { removeEventListener('pointerdown', unlock); navigator.serviceWorker?.removeEventListener('message', msg); };
  }, []);
  return null;
}
