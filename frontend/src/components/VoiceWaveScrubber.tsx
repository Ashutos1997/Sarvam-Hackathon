import React, { Component, Suspense, useCallback, useEffect, useRef, useState } from 'react';

const VoiceWaveRive = React.lazy(() => import('./VoiceWaveRive'));

// 1:1 speech-burst waveform bars matching Paper S4 (Desktop + Mobile)
const SPEECH_BURST_BARS = [
  3, 3, 8, 16, 24, 20, 13, 7, 3, 3, 9, 17, 25, 21, 15, 8, 3, 3, 3, 10, 18, 26, 22, 14, 7, 3, 3,
  11, 19, 23, 16, 9, 3, 3,
];

interface VoiceWaveScrubberProps {
  progress: number; // 0..100
  isPlaying: boolean;
  onSeek: (percent: number) => void;
  audioRef?: React.RefObject<HTMLAudioElement | null>;
  riveSrc?: string;
  stateMachine?: string;
  disabled?: boolean;
}

class RiveErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

export function VoiceWaveScrubber({
  progress,
  isPlaying,
  onSeek,
  audioRef,
  riveSrc,
  stateMachine = 'VoiceWave',
  disabled = false,
}: VoiceWaveScrubberProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const handleRef = useRef<HTMLSpanElement | null>(null);
  const barRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [hasRiveAsset, setHasRiveAsset] = useState(false);

  const clamped = Math.max(0, Math.min(100, progress));

  // Paint capsule position and active bars directly on DOM nodes (zero React re-renders)
  const applyVisualProgress = useCallback((pct: number) => {
    const safe = Math.max(0, Math.min(100, pct));
    if (handleRef.current) {
      handleRef.current.style.left = `${safe}%`;
    }
    const lastIdx = SPEECH_BURST_BARS.length - 1;
    barRefs.current.forEach((bar, i) => {
      if (!bar) return;
      const barPct = (i / lastIdx) * 100;
      bar.style.backgroundColor = barPct <= safe ? '#162038' : '#A7F3D0';
    });
  }, []);

  // Keep DOM visuals synced when paused/seeking/ended
  useEffect(() => {
    applyVisualProgress(clamped);
  }, [clamped, applyVisualProgress]);

  // 60fps requestAnimationFrame loop while playing (HTMLAudioElement timeupdate only fires ~4Hz)
  useEffect(() => {
    if (!isPlaying || isDragging) return;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    let rafId = 0;
    const tick = () => {
      const el = audioRef?.current;
      if (el && Number.isFinite(el.duration) && el.duration > 0) {
        applyVisualProgress((el.currentTime / el.duration) * 100);
      }
      rafId = window.requestAnimationFrame(tick);
    };
    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [isPlaying, isDragging, audioRef, applyVisualProgress]);

  // Only load the Rive WASM chunk when a riveSrc is explicitly passed and hosted (guards against 404s & SPA HTML fallback)
  useEffect(() => {
    if (!riveSrc) return;
    let cancelled = false;
    fetch(riveSrc, { method: 'HEAD' })
      .then((res) => {
        const ct = res.headers.get('content-type') || '';
        if (!cancelled && res.ok && !ct.includes('text/html')) {
          setHasRiveAsset(true);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [riveSrc]);

  const percentFromClientX = useCallback((clientX: number) => {
    const el = trackRef.current;
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return 0;
    return Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    const pct = percentFromClientX(e.clientX);
    applyVisualProgress(pct);
    onSeek(pct);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || disabled) return;
    const pct = percentFromClientX(e.clientX);
    applyVisualProgress(pct);
    onSeek(pct);
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setIsDragging(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      onSeek(Math.max(0, clamped - 5));
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      onSeek(Math.min(100, clamped + 5));
    } else if (e.key === 'Home') {
      e.preventDefault();
      onSeek(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      onSeek(100);
    }
  };

  const nativeWaveform = (
    <div className="pointer-events-none relative flex h-[36px] w-full items-center justify-between">
      {/* Whisper-faint drafting-ruler baseline tying S4 into the Thappa desk motif */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-[#CBD5E1]/65"
      />
      {SPEECH_BURST_BARS.map((h, i) => {
        const pct = (i / (SPEECH_BURST_BARS.length - 1)) * 100;
        const active = pct <= clamped;
        const isQuietDot = h <= 3;
        return (
          <span
            key={i}
            ref={(el) => {
              barRefs.current[i] = el;
            }}
            style={{
              height: h,
              backgroundColor: active ? '#162038' : '#A7F3D0',
              animationDelay: `${(i % 7) * 95}ms`,
            }}
            className={`relative w-[2.5px] shrink-0 rounded-full ${
              isPlaying && !isDragging && !isQuietDot ? 'animate-wave-pulse' : ''
            }`}
          />
        );
      })}
    </div>
  );

  return (
    <div
      ref={trackRef}
      role="slider"
      tabIndex={disabled ? -1 : 0}
      aria-label="Seek voice note"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamped)}
      aria-disabled={disabled || undefined}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      onKeyDown={handleKeyDown}
      className={`group relative flex min-h-[44px] flex-1 touch-none select-none items-center rounded-full focus-visible:outline-2 focus-visible:outline-[var(--color-brand)] focus-visible:outline-offset-2 ${
        disabled ? 'cursor-default opacity-80' : isDragging ? 'cursor-grabbing' : 'cursor-pointer'
      }`}
    >
      {hasRiveAsset && riveSrc ? (
        <RiveErrorBoundary fallback={nativeWaveform}>
          <Suspense fallback={nativeWaveform}>
            <div className="pointer-events-none h-[36px] w-full">
              <VoiceWaveRive
                src={riveSrc}
                stateMachine={stateMachine}
                isPlaying={isPlaying}
                isDragging={isDragging}
                progress={clamped}
              />
            </div>
          </Suspense>
        </RiveErrorBoundary>
      ) : (
        nativeWaveform
      )}

      {/* Centered amber capsule scrubber handle matching Paper S4 (60fps GPU-friendly via ref) */}
      <span
        ref={handleRef}
        aria-hidden="true"
        style={{ left: `${clamped}%` }}
        className={`pointer-events-none absolute top-1/2 h-[28px] w-[11px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-[#D97706] shadow-[0_1px_4px_rgba(27,67,50,0.24)] will-change-[left,transform] transition-transform duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isDragging ? 'scale-[1.18]' : 'group-hover:scale-[1.12]'
        }`}
      />
    </div>
  );
}
