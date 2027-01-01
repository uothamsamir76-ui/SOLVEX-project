import React from 'react';

export type ProgressBarSize = 'sm' | 'md' | 'lg';
export type ProgressBarColor = 'red' | 'green' | 'amber' | 'neutral';

export interface ProgressBarProps {
  value: number;
  max?: number;
  size?: ProgressBarSize;
  color?: ProgressBarColor;
  showLabel?: boolean;
  label?: string;
  className?: string;
}

const SIZE_CLASSES: Record<ProgressBarSize, string> = {
  sm: 'h-1.5',
  md: 'h-2',
  lg: 'h-3',
};

const COLOR_CLASSES: Record<ProgressBarColor, string> = {
  red: 'bg-primary',
  green: 'bg-success',
  amber: 'bg-warning',
  neutral: 'bg-secondary',
};

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  max = 100,
  size = 'md',
  color = 'red',
  showLabel = false,
  label,
  className = '',
}) => {
  const safeMax = max > 0 ? max : 100;
  const clamped = Math.max(0, Math.min(value, safeMax));
  const percent = Math.round((clamped / safeMax) * 100);

  return (
    <div className={`w-full ${className}`}>
      {(showLabel || label) && (
        <div className="mb-1.5 flex items-center justify-between gap-2 text-xs">
          <span className="font-medium text-secondary truncate">
            {label ?? ''}
          </span>
          {showLabel && (
            <span className="font-mono font-medium text-foreground shrink-0">
              {percent}%
            </span>
          )}
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-label={label ?? 'Progress'}
        className={`w-full overflow-hidden rounded-full bg-elevated border border-border-subtle ${SIZE_CLASSES[size]}`}
      >
        <div
          className={`h-full rounded-full transition-all duration-300 ease-out ${COLOR_CLASSES[color]}`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
};
