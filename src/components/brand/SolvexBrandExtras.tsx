import React from 'react';
import { SolvexLogo } from './SolvexLogo';

export interface SolvexLoaderProps {
  label?: string;
  fullScreen?: boolean;
}

export const SolvexLoader: React.FC<SolvexLoaderProps> = ({
  label = 'Loading SOLVEX...',
  fullScreen = false,
}) => {
  const content = (
    <div
      role="status"
      aria-live="polite"
      className="flex flex-col items-center justify-center gap-4 text-center"
    >
      <div className="relative flex items-center justify-center">
        <div
          className="h-14 w-14 rounded-2xl border-2 border-border border-t-primary animate-spin"
          aria-hidden="true"
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <SolvexLogo variant="symbol" size="sm" />
        </div>
      </div>
      {label && (
        <p className="text-sm font-medium text-secondary tracking-wide">
          {label}
        </p>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 flex min-h-screen w-full items-center justify-center bg-deep">
        {content}
      </div>
    );
  }

  return (
    <div className="flex min-h-[240px] w-full items-center justify-center p-8">
      {content}
    </div>
  );
};

export interface SolvexEmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export const SolvexEmptyState: React.FC<SolvexEmptyStateProps> = ({
  icon,
  title,
  description,
  action,
}) => {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card/60 px-6 py-12 text-center">
      {icon ? (
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-elevated text-secondary">
          {icon}
        </div>
      ) : (
        <div className="mb-4 opacity-90">
          <SolvexLogo variant="symbol" size="md" />
        </div>
      )}
      <h3 className="text-base font-semibold text-foreground">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-secondary">
        {description}
      </p>
      {action && <div className="mt-5 flex items-center gap-2">{action}</div>}
    </div>
  );
};
