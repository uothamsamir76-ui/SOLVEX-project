import React from 'react';

export interface SolvexLogoProps {
  variant?: 'full' | 'compact' | 'symbol';
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  className?: string;
}

const SIZE_CONFIG = {
  sm: {
    symbolH: 'h-7',
    compactH: 'h-7',
    fullW: 'w-44',
    wordmarkCompact: 'text-[15px]',
    gapCompact: 'gap-2',
  },
  md: {
    symbolH: 'h-9',
    compactH: 'h-8',
    fullW: 'w-56',
    wordmarkCompact: 'text-[17px]',
    gapCompact: 'gap-2.5',
  },
  lg: {
    symbolH: 'h-11',
    compactH: 'h-9',
    fullW: 'w-72',
    wordmarkCompact: 'text-xl',
    gapCompact: 'gap-3',
  },
} as const;

export const SolvexLogo: React.FC<SolvexLogoProps> = ({
  variant = 'compact',
  size = 'md',
  className = '',
}) => {
  const cfg = SIZE_CONFIG[size];

  if (variant === 'symbol') {
    return (
      <span
        className={`inline-flex shrink-0 items-center justify-center rounded-lg bg-[#0B0B0D]/60 p-0.5 light:bg-white light:ring-1 light:ring-border ${className}`}
        aria-label="SOLVEX"
      >
        <img
          src="/solvex-mark.png"
          alt="SOLVEX"
          className={`${cfg.symbolH} w-auto object-contain select-none drop-shadow-[0_0_6px_rgba(229,57,53,0.28)]`}
          draggable={false}
        />
      </span>
    );
  }

  if (variant === 'compact') {
    return (
      <span
        className={`inline-flex shrink-0 items-center ${cfg.gapCompact} select-none ${className}`}
      >
        <span className="inline-flex shrink-0 items-center justify-center rounded-lg bg-[#0B0B0D]/60 p-0.5 light:bg-white light:ring-1 light:ring-border">
          <img
            src="/solvex-mark.png"
            alt=""
            aria-hidden="true"
            className={`${cfg.compactH} w-auto object-contain select-none drop-shadow-[0_0_6px_rgba(229,57,53,0.25)]`}
            draggable={false}
          />
        </span>
        <span
          className={`solvex-wordmark leading-none whitespace-nowrap ${cfg.wordmarkCompact}`}
        >
          <span className="solvex-wordmark-solve">SOLVE</span>
          <span className="solvex-wordmark-x">X</span>
        </span>
      </span>
    );
  }

  return (
    <div
      className={`inline-flex shrink-0 flex-col items-center select-none ${className}`}
    >
      <div className="rounded-xl bg-[#0B0B0D]/30 px-2 py-1 light:bg-[#141417] light:shadow-md">
        <img
          src="/solvex-logo.png"
          alt="SOLVEX — Think. Code. Solve."
          className={`${cfg.fullW} h-auto object-contain select-none drop-shadow-[0_4px_18px_rgba(229,57,53,0.22)]`}
          draggable={false}
        />
      </div>
    </div>
  );
};
