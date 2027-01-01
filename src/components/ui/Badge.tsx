import React from 'react';
import type { Difficulty } from '../../types';

export type BadgeVariant =
  | 'default'
  | 'primary'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
  | 'outline';

export type BadgeSize = 'sm' | 'md';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  size?: BadgeSize;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  default: 'bg-elevated text-secondary border-border',
  primary:
    'bg-primary-muted text-primary-bright border-[var(--color-accent-border)]',
  success:
    'bg-[var(--color-success-muted)] text-success border-[var(--color-success)]/30',
  warning:
    'bg-[var(--color-warning-muted)] text-warning border-[var(--color-warning)]/30',
  danger:
    'bg-[var(--color-danger-muted)] text-danger border-[var(--color-danger)]/30',
  info: 'bg-[var(--color-info-muted)] text-info border-[var(--color-info)]/30',
  outline: 'bg-transparent text-secondary border-border',
};

const SIZE_CLASSES: Record<BadgeSize, string> = {
  sm: 'px-2 py-0.5 text-[11px] gap-1',
  md: 'px-2.5 py-1 text-xs gap-1.5',
};

export const Badge: React.FC<BadgeProps> = ({
  variant = 'default',
  size = 'sm',
  className = '',
  children,
  ...props
}) => {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-md border font-medium leading-none whitespace-nowrap ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
};

export interface DifficultyBadgeProps {
  difficulty: Difficulty;
  size?: BadgeSize;
  className?: string;
}

const DIFFICULTY_VARIANT: Record<Difficulty, BadgeVariant> = {
  Easy: 'success',
  Medium: 'warning',
  Hard: 'danger',
};

export const DifficultyBadge: React.FC<DifficultyBadgeProps> = ({
  difficulty,
  size = 'sm',
  className = '',
}) => {
  return (
    <Badge
      variant={DIFFICULTY_VARIANT[difficulty]}
      size={size}
      className={className}
    >
      {difficulty}
    </Badge>
  );
};
