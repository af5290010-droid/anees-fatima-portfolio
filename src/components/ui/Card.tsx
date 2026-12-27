/**
 * Frosted glass card container with hairline border and subtle accent hover glow.
 */
import React from 'react';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

export function Card({
  padding = 'md',
  className = '',
  children,
  ...props
}: CardProps) {
  const padClass =
    padding === 'none'
      ? ''
      : padding === 'sm'
        ? 'p-4'
        : padding === 'lg'
          ? 'p-7 sm:p-8'
          : 'p-6';

  return (
    <div
      className={`glass-card rounded-2xl ${padClass} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
