/**
 * Desktop-only cursor glow follower respecting prefers-reduced-motion.
 */
import { useEffect, useState } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export function CursorGlow() {
  const prefersReduced = useReducedMotion();
  const [pos, setPos] = useState({ x: -400, y: -400 });
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (prefersReduced) return;
    if (typeof window === 'undefined' || !window.matchMedia('(pointer: fine)').matches) return;

    const handleMove = (event: MouseEvent) => {
      setPos({ x: event.clientX, y: event.clientY });
      if (!active) setActive(true);
    };
    const handleLeave = () => setActive(false);

    window.addEventListener('mousemove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, [prefersReduced, active]);

  if (prefersReduced) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-[1] hidden h-[360px] w-[360px] rounded-full opacity-0 transition-opacity duration-300 lg:block"
      style={{
        opacity: active ? 0.16 : 0,
        transform: `translate3d(${pos.x - 180}px, ${pos.y - 180}px, 0)`,
        background:
          'radial-gradient(circle, var(--accent) 0%, rgba(139,92,246,0.35) 35%, transparent 70%)',
        filter: 'blur(36px)',
      }}
    />
  );
}
