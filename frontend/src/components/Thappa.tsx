import { useEffect, useRef, useState } from 'react';

export type ThappaMood = 'idle' | 'scanning' | 'error' | 'settled';

/**
 * Thappa — Niptara's hand-crafted geometric rubber-stamp mascot.
 * Pure vector SVG, zero genAI, contoured handle + collar + bevel + expressive face.
 * Poke him — on the 3rd tap he blushes!
 */
export function Thappa({
  mood = 'idle',
  size = 40,
  className = '',
  animate = true,
}: {
  mood?: ThappaMood;
  size?: number;
  className?: string;
  animate?: boolean;
}) {
  const [pokeTick, setPokeTick] = useState(0);
  const [blush, setBlush] = useState(false);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const leftPupilRef = useRef<SVGCircleElement | null>(null);
  const rightPupilRef = useRef<SVGCircleElement | null>(null);

  useEffect(() => {
    if (mood !== 'idle' || !animate) return;
    if (typeof window === 'undefined' || !window.matchMedia) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    const restX = 0.35;
    const restY = -0.35;
    const maxOffset = 0.88;
    let rafId = 0;
    let pendingX: number | null = null;
    let pendingY: number | null = null;

    const applyPupils = (dx: number, dy: number) => {
      leftPupilRef.current?.setAttribute('transform', `translate(${dx.toFixed(2)} ${dy.toFixed(2)})`);
      rightPupilRef.current?.setAttribute('transform', `translate(${dx.toFixed(2)} ${dy.toFixed(2)})`);
    };

    const update = () => {
      rafId = 0;
      const svg = svgRef.current;
      if (!svg || pendingX === null || pendingY === null) return;
      const rect = svg.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.56;
      const vx = pendingX - cx;
      const vy = pendingY - cy;
      const dist = Math.hypot(vx, vy);
      if (dist < 1) {
        applyPupils(restX, restY);
        return;
      }
      // Smooth saturation so eyes react right nearby and settle at maxOffset far away
      const strength = Math.min(1, dist / 140) * maxOffset;
      applyPupils((vx / dist) * strength, (vy / dist) * strength);
    };

    const onMove = (e: PointerEvent) => {
      pendingX = e.clientX;
      pendingY = e.clientY;
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    const onLeave = () => {
      pendingX = null;
      pendingY = null;
      applyPupils(restX, restY);
    };

    applyPupils(restX, restY);
    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, [mood, animate]);

  const handlePoke = () => {
    const next = pokeTick + 1;
    setPokeTick(next);
    if (next % 3 === 0) {
      setBlush(true);
      window.setTimeout(() => setBlush(false), 1600);
    }
  };

  const pokeClass = animate && pokeTick > 0 ? 'animate-thappa-poke' : '';

  if (mood === 'scanning') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        onClick={handlePoke}
        className={`cursor-pointer overflow-visible ${className}`.trim()}
        aria-hidden="true"
      >
        <rect x="7" y="34" width="20" height="2" rx="1" fill="#162038" />
        <rect x="29" y="34" width="4" height="2" rx="1" fill="#6FD39C" className={animate ? 'animate-thappa-scandot' : undefined} />
        <g key={pokeTick} className={pokeClass || (animate ? 'animate-thappa-rock' : undefined)}>
          <g transform="rotate(-7 20 20) translate(0 -1.4)">
          <path d="M14.5 9.2C14.5 5.9 16.9 3.6 20 3.6C23.1 3.6 25.5 5.9 25.5 9.2C25.5 11.4 24.1 13.1 22.8 14.1L22.5 16.2H17.5L17.2 14.1C15.9 13.1 14.5 11.4 14.5 9.2Z" fill="#162038" />
          <path d="M17.2 6.8C17.8 5.8 18.8 5.3 20 5.3" stroke="#475B82" strokeWidth="1.4" strokeLinecap="round" />
          <rect x="15.8" y="15.2" width="8.4" height="2.4" rx="1.2" fill="#324468" />
          <path d="M9.5 20.5C9.5 18.1 11.4 16.6 14 16.6H26C28.6 16.6 30.5 18.1 30.5 20.5V27.6H9.5V20.5Z" fill="#162038" />
          <path d="M12.2 18.4H27.8" stroke="#2D3F63" strokeWidth="1.2" strokeLinecap="round" />
          <circle cx="15.8" cy="23.2" r="1.8" fill="#FFFFFF" />
          <circle cx="16" cy="23.8" r="0.7" fill="#162038" />
          <circle cx="24.2" cy="23.2" r="1.8" fill="#FFFFFF" />
          <circle cx="24.4" cy="23.8" r="0.7" fill="#162038" />
          <path d="M13.8 20.2L17.4 20.6" stroke="#8FA2C7" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M26.2 20.2L22.6 20.6" stroke="#8FA2C7" strokeWidth="1.2" strokeLinecap="round" />
          <rect x="7" y="27.2" width="26" height="2.8" rx="1.4" fill="#324468" />
          <rect x="6" y="29.8" width="28" height="3.2" rx="1.6" fill="#162038" />
          </g>
        </g>
      </svg>
    );
  }

  if (mood === 'error') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        onClick={handlePoke}
        className={`cursor-pointer overflow-visible ${className}`.trim()}
        aria-hidden="true"
      >
        <ellipse cx="20" cy="35" rx="12" ry="1.8" fill="#F4D3D3" />
        <g key={pokeTick} className={pokeClass || (animate ? 'animate-thappa-shake' : undefined)}>
          <g transform="rotate(6 20 20)">
          <path d="M14.5 9.2C14.5 5.9 16.9 3.6 20 3.6C23.1 3.6 25.5 5.9 25.5 9.2C25.5 11.4 24.1 13.1 22.8 14.1L22.5 16.2H17.5L17.2 14.1C15.9 13.1 14.5 11.4 14.5 9.2Z" fill="#162038" />
          <path d="M17.2 6.8C17.8 5.8 18.8 5.3 20 5.3" stroke="#475B82" strokeWidth="1.4" strokeLinecap="round" />
          <rect x="15.8" y="15.2" width="8.4" height="2.4" rx="1.2" fill="#324468" />
          <path d="M9.5 20.5C9.5 18.1 11.4 16.6 14 16.6H26C28.6 16.6 30.5 18.1 30.5 20.5V27.6H9.5V20.5Z" fill="#162038" />
          <path d="M12.2 18.4H27.8" stroke="#2D3F63" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M13.8 20.8L17.2 22.4L13.8 24" stroke="#FFFFFF" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M26.2 20.8L22.8 22.4L26.2 24" stroke="#FFFFFF" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M17.8 25.3C18.7 24.6 19.6 25.8 20.5 25.1C21.2 24.6 21.8 24.9 22.2 25.2" stroke="#CBD4E1" strokeWidth="1.2" strokeLinecap="round" />
          <rect x="7" y="27.2" width="26" height="2.8" rx="1.4" fill="#324468" />
          <rect x="6" y="29.8" width="28" height="3.2" rx="1.6" fill="#162038" />
          <rect x="9.5" y="33.1" width="21" height="1.5" rx="0.75" fill="#9E2A2B" opacity="0.5" />
          </g>
        </g>
      </svg>
    );
  }

  if (mood === 'settled') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        onClick={handlePoke}
        className={`cursor-pointer overflow-visible ${className}`.trim()}
        aria-hidden="true"
      >
        <rect x="6.5" y="33.6" width="27" height="2.6" rx="1.3" fill="#6FD39C" className={animate ? 'animate-thappa-ink' : undefined} />
        <g className={animate ? 'animate-thappa-spark' : undefined}>
          <path d="M33 15.5L35.2 14.3" stroke="#6FD39C" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M34 19.5H36.4" stroke="#6FD39C" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M7 15.5L4.8 14.3" stroke="#6FD39C" strokeWidth="1.6" strokeLinecap="round" />
        </g>
        <g key={pokeTick} className={pokeClass || (animate ? 'animate-thappa-stamp' : undefined)}>
          <g transform="translate(0 0.8)">
          <path d="M14.5 9.2C14.5 5.9 16.9 3.6 20 3.6C23.1 3.6 25.5 5.9 25.5 9.2C25.5 11.4 24.1 13.1 22.8 14.1L22.5 16.2H17.5L17.2 14.1C15.9 13.1 14.5 11.4 14.5 9.2Z" fill="#162038" />
          <path d="M17.2 6.8C17.8 5.8 18.8 5.3 20 5.3" stroke="#475B82" strokeWidth="1.4" strokeLinecap="round" />
          <rect x="15.8" y="15.2" width="8.4" height="2.4" rx="1.2" fill="#324468" />
          <path d="M9.5 20.5C9.5 18.1 11.4 16.6 14 16.6H26C28.6 16.6 30.5 18.1 30.5 20.5V27.6H9.5V20.5Z" fill="#162038" />
          <path d="M12.2 18.4H27.8" stroke="#2D3F63" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M13.5 22.8C14.2 20.8 17.2 20.8 17.9 22.8" stroke="#FFFFFF" strokeWidth="1.7" strokeLinecap="round" />
          <path d="M22.1 22.8C22.8 20.8 25.8 20.8 26.5 22.8" stroke="#FFFFFF" strokeWidth="1.7" strokeLinecap="round" />
          <circle cx="13" cy="24.6" r="1.15" fill="#6FD39C" opacity="0.65" />
          <circle cx="27" cy="24.6" r="1.15" fill="#6FD39C" opacity="0.65" />
          <path d="M18.2 24.5C19.1 25.5 20.9 25.5 21.8 24.5" stroke="#FFFFFF" strokeWidth="1.3" strokeLinecap="round" />
          <rect x="7" y="27.2" width="26" height="2.8" rx="1.4" fill="#324468" />
          <rect x="6" y="29.8" width="28" height="3.2" rx="1.6" fill="#162038" />
          </g>
        </g>
      </svg>
    );
  }

  return (
    <svg
      ref={svgRef}
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      onClick={handlePoke}
      className={`cursor-pointer overflow-visible ${className}`.trim()}
      aria-hidden="true"
    >
      <ellipse cx="20" cy="35.2" rx="13" ry="1.8" fill="#E1E6EE" />
      <g key={pokeTick} className={pokeClass || (animate ? 'animate-thappa-idle' : undefined)}>
      <path d="M14.5 9.2C14.5 5.9 16.9 3.6 20 3.6C23.1 3.6 25.5 5.9 25.5 9.2C25.5 11.4 24.1 13.1 22.8 14.1L22.5 16.2H17.5L17.2 14.1C15.9 13.1 14.5 11.4 14.5 9.2Z" fill="#162038" />
      <path d="M17.2 6.8C17.8 5.8 18.8 5.3 20 5.3" stroke="#475B82" strokeWidth="1.4" strokeLinecap="round" />
      <rect x="15.8" y="15.2" width="8.4" height="2.4" rx="1.2" fill="#324468" />
      <path d="M9.5 20.5C9.5 18.1 11.4 16.6 14 16.6H26C28.6 16.6 30.5 18.1 30.5 20.5V27.6H9.5V20.5Z" fill="#162038" />
      <path d="M12.2 18.4H27.8" stroke="#2D3F63" strokeWidth="1.2" strokeLinecap="round" />
      <g className={animate ? 'animate-thappa-blink' : undefined}>
        <circle cx="15.8" cy="22.6" r="1.7" fill="#FFFFFF" />
        <circle ref={leftPupilRef} cx="15.8" cy="22.6" r="0.6" fill="#162038" transform="translate(0.35 -0.35)" />
        <circle cx="24.2" cy="22.6" r="1.7" fill="#FFFFFF" />
        <circle ref={rightPupilRef} cx="24.2" cy="22.6" r="0.6" fill="#162038" transform="translate(0.35 -0.35)" />
      </g>
      <path d="M18.6 24.6C19.3 25.3 20.7 25.3 21.4 24.6" stroke="#FFFFFF" strokeWidth="1.3" strokeLinecap="round" />
      {blush && (
        <>
          <circle cx="13" cy="24.6" r="1.2" fill="#6FD39C" opacity="0.8" />
          <circle cx="27" cy="24.6" r="1.2" fill="#6FD39C" opacity="0.8" />
        </>
      )}
      <rect x="7" y="27.2" width="26" height="2.8" rx="1.4" fill="#324468" />
      <rect x="6" y="29.8" width="28" height="3.2" rx="1.6" fill="#162038" />
      <rect x="9.5" y="33.2" width="21" height="1.6" rx="0.8" fill="#CBD4E1" />
      </g>
    </svg>
  );
}
