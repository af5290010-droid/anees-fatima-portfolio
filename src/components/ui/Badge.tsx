/**
 * Subtle typographic label/badge for functional status callouts (e.g., Featured, Runner-Up).
 */
import React from 'react';

export interface BadgeProps {
  children: React.ReactNode;
  tone?: 'accent' | 'amber' | 'emerald' | 'neutral';
  className?: string;
}

export function Badge({ children, tone = 'accent', className = '' }: BadgeProps) {
  const toneClass =
    tone === 'amber'
      ? 'border-amber-400/40 bg-amber-400/12 text-amber-200'
      : tone === 'emerald'
        ? 'border-emerald-400/40 bg-emerald-400/12 text-emerald-200'
        : tone === 'neutral'
          ? 'border-white/15 bg-white/5 text-slate-200'
          : 'border-[var(--accent)]/40 bg-[var(--accent-soft)] text-[var(--accent)]';

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1 text-xs font-medium tracking-wide ${toneClass} ${className}`}
    >
      {children}
    </span>
  );
}
