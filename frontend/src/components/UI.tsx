import { Check } from '@phosphor-icons/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import type { Tone } from '../types';
import { Thappa } from './Thappa';

export function NiptaraLogo({ size = 32 }: { size?: number }) {
  return (
    <div className="flex items-center gap-2">
      <Thappa mood="idle" size={size} className="shrink-0" />
      <span className="text-[20px] font-bold tracking-[-0.03em] text-[var(--color-ink)]">
        Niptara
      </span>
      <span className="font-indic pt-[2px] text-[13px] font-medium leading-[16px] text-[var(--color-ink-muted)]">
        निपटारा
      </span>
    </div>
  );
}

export function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  disabled = false,
  type = 'button',
  onClick,
  children,
  className = '',
  ...rest
}: {
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md';
  fullWidth?: boolean;
  children: ReactNode;
  className?: string;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'className'>) {
  const base =
    'inline-flex items-center justify-center gap-2 font-medium transition-all duration-150 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-[var(--color-brand)] focus-visible:outline-offset-2';
  const sizing = size === 'sm' ? 'px-3.5 py-2 text-[13px] rounded-[8px]' : 'px-[18px] py-[11px] text-[14px] rounded-[8px]';
  const styles =
    variant === 'primary'
      ? 'bg-[var(--color-brand)] text-white border border-[var(--color-brand)] border-b-[3px] border-b-[#0B2118] shadow-[0_3px_10px_-4px_rgba(27,67,50,0.35)] hover:bg-[var(--color-brand-hover)] active:bg-[var(--color-brand-active)] active:border-b active:translate-y-[2px] active:shadow-none font-semibold'
      : variant === 'secondary'
      ? 'bg-[var(--color-tray)] text-[var(--color-ink)] border border-[var(--color-line-strong)] hover:bg-[#E2E8F0] active:bg-[#CBD5E1] active:scale-[0.985] font-medium'
      : 'bg-white text-[var(--color-ink)] border border-[var(--color-line)] hover:bg-[var(--color-tray)] active:bg-[#E2E8F0] active:scale-[0.985]';

  return (
    <button
      {...rest}
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`${base} ${sizing} ${styles} ${fullWidth ? 'w-full' : 'w-fit'} ${className}`}
    >
      {children}
    </button>
  );
}

const TONE_CLASSES: Record<Tone, string> = {
  dispute: 'text-[var(--color-dispute)] bg-[var(--color-dispute-bg)] border-[var(--color-dispute-br)]',
  action: 'text-[var(--color-action)] bg-[var(--color-action-bg)] border-[var(--color-action-br)]',
  settled: 'text-[var(--color-settled)] bg-[var(--color-settled-bg)] border-[var(--color-settled-br)]',
  neutral: 'text-[var(--color-ink-muted)] bg-[var(--color-tray)] border-[var(--color-line)]',
};

const TONE_DOT: Record<Tone, string> = {
  dispute: 'bg-[var(--color-dispute)]',
  action: 'bg-[var(--color-action)]',
  settled: 'bg-[var(--color-settled)]',
  neutral: 'bg-[var(--color-ink-muted)]',
};

export function StampBadge({
  tone = 'neutral',
  label,
  dot = false,
  stamped = false,
}: {
  tone?: Tone;
  label: string;
  dot?: boolean;
  stamped?: boolean;
}) {
  const stampedFrame =
    tone === 'dispute'
      ? 'border-[1.5px] border-[var(--color-dispute)] -rotate-[1.2deg] shadow-[0_2px_0_rgba(158,42,43,0.14)]'
      : tone === 'action'
      ? 'border-[1.5px] border-[var(--color-action)] rotate-[0.9deg] shadow-[0_2px_0_rgba(146,64,14,0.14)]'
      : tone === 'settled'
      ? 'border-[1.5px] border-[var(--color-settled)] -rotate-[0.8deg] shadow-[0_2px_0_rgba(27,67,50,0.14)]'
      : 'border-[1.5px] border-[var(--color-ink-muted)] -rotate-[0.6deg] shadow-[0_2px_0_rgba(71,85,105,0.12)]';

  const innerDash =
    tone === 'dispute'
      ? 'border-[rgba(158,42,43,0.42)]'
      : tone === 'action'
      ? 'border-[rgba(146,64,14,0.42)]'
      : tone === 'settled'
      ? 'border-[rgba(27,67,50,0.38)]'
      : 'border-[rgba(71,85,105,0.35)]';

  if (stamped) {
    return (
      <span
        className={`font-mono-num animate-stamp inline-flex w-fit rounded-[7px] p-[3px] ${TONE_CLASSES[tone]} ${stampedFrame}`}
      >
        <span
          className={`inline-flex items-center gap-1.5 rounded-[4px] border border-dashed px-3 py-[4px] text-[12px] font-bold tracking-[0.04em] ${innerDash}`}
        >
          {dot && <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${TONE_DOT[tone]}`} />}
          {label}
        </span>
      </span>
    );
  }

  return (
    <span
      className={`font-mono-num inline-flex w-fit items-center gap-1.5 border px-2.5 py-1 text-[12px] font-semibold tracking-[0.02em] ${
        dot ? 'rounded-full' : 'rounded-[4px]'
      } ${TONE_CLASSES[tone]}`}
    >
      {dot && <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${TONE_DOT[tone]}`} />}
      {label}
    </span>
  );
}

export function StepRow({
  status,
  label,
  meta,
}: {
  status: 'done' | 'active' | 'pending';
  label: string;
  meta: string;
}) {
  return (
    <div
      className={`flex w-full items-center justify-between gap-3 px-4 py-3.5 border-b border-[#F0F3F7] last:border-b-0 ${
        status === 'active' ? 'bg-[#F8FAFC]' : 'bg-white'
      }`}
    >
      <div className="flex min-w-0 items-center gap-3">
        {status === 'done' && (
          <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--color-settled-bg)]">
            <Check size={12} weight="bold" className="text-[var(--color-settled)]" />
          </div>
        )}
        {status === 'active' && (
          <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--color-brand)] shadow-[0_0_0_4px_rgba(16,185,129,0.18)]">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
          </div>
        )}
        {status === 'pending' && (
          <div className="h-5 w-5 shrink-0 rounded-full border-[1.5px] border-[#CBD4E1]" />
        )}
        <span
          className={`truncate text-[14px] ${
            status === 'active'
              ? 'font-semibold text-[var(--color-ink)]'
              : status === 'done'
              ? 'font-medium text-[var(--color-ink-muted)]'
              : 'text-[var(--color-ink-subtle)]'
          }`}
        >
          {label}
        </span>
      </div>
      <span
        className={`font-mono-num shrink-0 text-[12px] ${
          status === 'done'
            ? 'font-medium text-[var(--color-settled)]'
            : status === 'active'
            ? 'font-medium text-[var(--color-ink)]'
            : 'text-[var(--color-ink-subtle)]'
        }`}
      >
        {meta}
      </span>
    </div>
  );
}

export function ChecklistItem({
  checked,
  label,
  onToggle,
}: {
  checked: boolean;
  label: string;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={onToggle}
      className="flex w-full cursor-pointer items-center gap-2.5 rounded-[8px] px-2 py-1.5 text-left transition-colors hover:bg-[var(--color-tray)] focus-visible:outline-2 focus-visible:outline-[var(--color-brand)]"
    >
      <div
        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] transition-colors ${
          checked
            ? 'animate-check-pop border border-[var(--color-settled)] bg-[var(--color-settled)]'
            : 'border-[1.5px] border-[#B9C4D6] bg-white'
        }`}
      >
        {checked && <Check size={11} weight="bold" className="text-white" />}
      </div>
      <span
        className={`text-[14px] leading-snug ${
          checked ? 'text-[var(--color-ink-subtle)] line-through' : 'text-[var(--color-ink)]'
        }`}
      >
        {label}
      </span>
    </button>
  );
}

/**
 * Scrollable container with subtle edge fade/blur shown ONLY when content overflows
 * and can actually scroll in that direction. Zero visual noise when content fits.
 */
export function ScrollFadeArea({
  children,
  className = '',
  innerClassName = '',
  fade = 'white',
  showTop = true,
  showBottom = true,
}: {
  children: ReactNode;
  className?: string;
  innerClassName?: string;
  fade?: 'white' | 'desk';
  showTop?: boolean;
  showBottom?: boolean;
}) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [edges, setEdges] = useState({ top: false, bottom: false });

  const update = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const top = showTop && el.scrollTop > 4;
    const bottom = showBottom && el.scrollHeight - el.clientHeight - el.scrollTop > 4;
    setEdges((prev) => (prev.top === top && prev.bottom === bottom ? prev : { top, bottom }));
  }, [showTop, showBottom]);

  useEffect(() => {
    const raf = window.requestAnimationFrame(update);
    const el = scrollRef.current;
    const ro = typeof ResizeObserver !== 'undefined' && el ? new ResizeObserver(update) : null;
    if (ro && el) ro.observe(el);
    window.addEventListener('resize', update);
    return () => {
      window.cancelAnimationFrame(raf);
      ro?.disconnect();
      window.removeEventListener('resize', update);
    };
  }, [update, children]);

  const topGrad =
    fade === 'desk'
      ? 'from-[var(--color-desk)] via-[var(--color-desk)]/85 to-transparent'
      : 'from-white via-white/85 to-transparent';
  const bottomGrad =
    fade === 'desk'
      ? 'from-[var(--color-desk)] via-[var(--color-desk)]/85 to-transparent'
      : 'from-white via-white/85 to-transparent';

  return (
    <div className={`relative flex min-h-0 flex-1 flex-col overflow-hidden ${className}`}>
      {showTop && (
        <div
          aria-hidden="true"
          className={`fade-blur-top pointer-events-none absolute inset-x-0 top-0 z-10 h-9 bg-gradient-to-b backdrop-blur-[2.5px] transition-opacity duration-200 ${topGrad} ${
            edges.top ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}
      <div
        ref={scrollRef}
        onScroll={update}
        className={`flex min-h-0 flex-1 flex-col overflow-y-auto ${innerClassName}`}
      >
        {children}
      </div>
      {showBottom && (
        <div
          aria-hidden="true"
          className={`fade-blur-bottom pointer-events-none absolute inset-x-0 bottom-0 z-10 h-9 bg-gradient-to-t backdrop-blur-[2.5px] transition-opacity duration-200 ${bottomGrad} ${
            edges.bottom ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}
    </div>
  );
}
