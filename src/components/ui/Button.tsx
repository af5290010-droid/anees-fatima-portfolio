/**
 * Reusable button component with accent gradient variants, subtle hover lift,
 * accessible focus rings, and optional magnetic pointer response.
 */
import React, { useRef, useState } from 'react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  magnetic?: boolean;
}

export function Button({
  variant = 'primary',
  size = 'md',
  magnetic = false,
  className = '',
  children,
  disabled,
  onMouseMove,
  onMouseLeave,
  ...props
}: ButtonProps) {
  const prefersReduced = useReducedMotion();
  const ref = useRef<HTMLButtonElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMouseMove = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (magnetic && !prefersReduced && !disabled && ref.current) {
      const rect = ref.current.getBoundingClientRect();
      const dx = event.clientX - (rect.left + rect.width / 2);
      const dy = event.clientY - (rect.top + rect.height / 2);
      setOffset({ x: dx * 0.14, y: dy * 0.14 });
    }
    onMouseMove?.(event);
  };

  const handleMouseLeave = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (magnetic) setOffset({ x: 0, y: 0 });
    onMouseLeave?.(event);
  };

  const sizeClass =
    size === 'sm'
      ? 'px-3.5 py-2 text-xs min-h-[38px]'
      : size === 'lg'
        ? 'px-7 py-3.5 text-sm min-h-[48px]'
        : 'px-5 py-2.5 text-sm min-h-[44px]';

  const variantClass =
    variant === 'primary'
      ? 'bg-gradient-to-r from-[var(--accent)] via-[var(--accent-secondary)] to-[var(--accent-tertiary)] text-slate-950 font-semibold shadow-lg shadow-[var(--accent-glow)] hover:brightness-110'
      : variant === 'secondary'
        ? 'border border-white/15 bg-white/5 text-slate-100 hover:border-[var(--accent)] hover:bg-white/10 font-medium'
        : variant === 'danger'
          ? 'border border-rose-500/40 bg-rose-500/15 text-rose-200 hover:bg-rose-500/25 font-medium'
          : 'text-slate-300 hover:bg-white/8 hover:text-white font-medium';

  return (
    <button
      ref={ref}
      type={props.type ?? 'button'}
      disabled={disabled}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={
        magnetic && !prefersReduced && (offset.x !== 0 || offset.y !== 0)
          ? { transform: `translate3d(${offset.x}px, ${offset.y}px, 0)` }
          : undefined
      }
      className={`inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl transition duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:brightness-100 ${sizeClass} ${variantClass} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
