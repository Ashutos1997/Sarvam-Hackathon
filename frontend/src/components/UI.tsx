import {
  ArrowRight,
  Buildings,
  Check,
  CreditCard,
  FirstAidKit,
  House,
} from '@phosphor-icons/react';
import type { ReactNode } from 'react';
import type { Tone } from '../types';

export function NiptaraLogo({ size = 28 }: { size?: number }) {
  return (
    <div className="flex items-center gap-2.5">
      <div
        className="flex shrink-0 items-center justify-center rounded-[7px] bg-[var(--color-ink)]"
        style={{ width: size, height: size }}
      >
        <svg width={size * 0.57} height={size * 0.57} viewBox="0 0 24 24" fill="none">
          <path d="M6 3h8l4 4v14H6V3z" stroke="#FFFFFF" strokeWidth="1.8" strokeLinejoin="round" />
          <path
            d="M9 14l2.2 2.2L15.5 11.5"
            stroke="#6FD39C"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <span className="text-[20px] font-bold tracking-[-0.03em] text-[var(--color-ink)]">
        Niptara
      </span>
      <span className="font-indic pt-[3px] text-[13px] font-medium leading-[16px] text-[var(--color-ink-muted)]">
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
  onClick,
  children,
  className = '',
}: {
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md';
  fullWidth?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  children: ReactNode;
  className?: string;
}) {
  const base =
    'inline-flex items-center justify-center gap-2 font-medium transition-all duration-150 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-[#2A4B8D] focus-visible:outline-offset-2';
  const sizing = size === 'sm' ? 'px-3.5 py-2 text-[13px] rounded-[8px]' : 'px-[18px] py-[11px] text-[14px] rounded-[10px]';
  const styles =
    variant === 'primary'
      ? 'bg-[var(--color-ink)] text-white border border-[var(--color-ink)] hover:bg-[#213052] active:bg-[#0E1526] font-semibold'
      : variant === 'secondary'
      ? 'bg-[var(--color-tray)] text-[var(--color-ink)] border border-[var(--color-line)] hover:bg-[#EAEEF4] active:bg-[#DFE5EE]'
      : 'bg-white text-[var(--color-ink)] border border-[var(--color-line)] hover:bg-[var(--color-tray)] active:bg-[#EAEEF4]';

  return (
    <button
      type="button"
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
  const stampedBorder =
    tone === 'dispute'
      ? 'border-[1.5px] border-[var(--color-dispute)]'
      : tone === 'action'
      ? 'border-[1.5px] border-[var(--color-action)]'
      : tone === 'settled'
      ? 'border-[1.5px] border-[var(--color-settled)]'
      : 'border-[1.5px] border-[var(--color-ink-muted)]';

  return (
    <span
      className={`font-mono-num inline-flex w-fit items-center gap-1.5 px-2.5 py-1 text-[12px] ${
        dot ? 'rounded-full' : stamped ? 'rounded-[4px]' : 'rounded-[5px]'
      } ${TONE_CLASSES[tone]} ${
        stamped
          ? `animate-stamp ${stampedBorder} font-bold tracking-[0.05em] px-3 py-[5px]`
          : 'border font-semibold tracking-[0.02em]'
      }`}
    >
      {dot && <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${TONE_DOT[tone]}`} />}
      {label}
    </span>
  );
}

export function SampleCard({
  tone = 'neutral',
  meta,
  title,
  subtitle,
  onClick,
}: {
  tone?: Tone;
  meta: string;
  title: string;
  subtitle: string;
  onClick: () => void;
}) {
  const Icon =
    tone === 'dispute'
      ? FirstAidKit
      : tone === 'action'
      ? CreditCard
      : tone === 'settled'
      ? Buildings
      : House;

  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex w-full cursor-pointer items-center justify-between gap-3 border-b border-[var(--color-line)] py-3 text-left transition-colors hover:bg-[var(--color-tray)]/60 focus-visible:outline-2 focus-visible:outline-[#2A4B8D] sm:px-1"
    >
      <div className="flex min-w-0 items-center gap-3">
        <Icon
          size={18}
          weight="regular"
          className="shrink-0 text-[var(--color-ink-muted)] transition-colors group-hover:text-[var(--color-ink)]"
        />
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="truncate text-[14px] font-semibold text-[var(--color-ink)]">{title}</span>
          <span className="truncate text-[12.5px] text-[var(--color-ink-muted)]">{subtitle}</span>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2.5">
        <span
          className={`font-mono-num text-[12.5px] font-medium ${
            meta === 'FYI' ? 'text-[var(--color-settled)]' : 'text-[var(--color-ink)]'
          }`}
        >
          {meta}
        </span>
        <ArrowRight
          size={14}
          className="hidden text-[var(--color-ink-subtle)] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[var(--color-ink)] sm:block"
        />
      </div>
    </button>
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
          <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--color-ink)]">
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
      onClick={onToggle}
      className="flex w-full cursor-pointer items-center gap-2.5 rounded-[8px] px-2 py-1.5 text-left transition-colors hover:bg-[var(--color-tray)] focus-visible:outline-2 focus-visible:outline-[#2A4B8D]"
    >
      <div
        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] transition-colors ${
          checked
            ? 'border border-[var(--color-settled)] bg-[var(--color-settled)]'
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
