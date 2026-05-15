import { useState, useEffect } from 'react';

export function useTimeSinceSmoke(lastSmokedAt: number | null): number {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!lastSmokedAt) { setElapsed(0); return; }
    const tick = () => setElapsed(Math.floor((Date.now() - lastSmokedAt) / 1000));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [lastSmokedAt]);

  return elapsed;
}

export function formatElapsed(s: number): string {
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ${s % 60}s`;
  const h = Math.floor(m / 60);
  const rm = m % 60;
  return rm > 0 ? `${h}h ${rm}m` : `${h}h`;
}
