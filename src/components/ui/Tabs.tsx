import React from 'react';

export interface TabItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  count?: number;
}

export interface TabsProps {
  items: TabItem[];
  activeId: string;
  onChange: (id: string) => void;
  variant?: 'underline' | 'pill';
  className?: string;
}

export const Tabs: React.FC<TabsProps> = ({
  items,
  activeId,
  onChange,
  variant = 'underline',
  className = '',
}) => {
  if (variant === 'pill') {
    return (
      <div
        role="tablist"
        className={`inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-xl border border-border bg-elevated p-1 ${className}`}
      >
        {items.map((item) => {
          const isActive = item.id === activeId;
          return (
            <button
              key={item.id}
              role="tab"
              type="button"
              aria-selected={isActive}
              onClick={() => onChange(item.id)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
                isActive
                  ? 'bg-primary text-white shadow-sm'
                  : 'text-secondary hover:bg-hover hover:text-foreground'
              }`}
            >
              {item.icon && <span className="inline-flex shrink-0">{item.icon}</span>}
              <span>{item.label}</span>
              {typeof item.count === 'number' && (
                <span
                  className={`rounded-md px-1.5 py-0.5 text-[10px] font-mono leading-none ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-card text-muted'
                  }`}
                >
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      role="tablist"
      className={`flex max-w-full items-center gap-1 overflow-x-auto border-b border-border ${className}`}
    >
      {items.map((item) => {
        const isActive = item.id === activeId;
        return (
          <button
            key={item.id}
            role="tab"
            type="button"
            aria-selected={isActive}
            onClick={() => onChange(item.id)}
            className={`relative inline-flex shrink-0 items-center gap-2 px-3.5 py-2.5 text-sm font-medium whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/40 ${
              isActive
                ? 'text-foreground'
                : 'text-secondary hover:text-foreground'
            }`}
          >
            {item.icon && (
              <span
                className={`inline-flex shrink-0 ${
                  isActive ? 'text-primary-bright' : 'text-muted'
                }`}
              >
                {item.icon}
              </span>
            )}
            <span>{item.label}</span>
            {typeof item.count === 'number' && (
              <span
                className={`rounded-md px-1.5 py-0.5 text-[11px] font-mono leading-none ${
                  isActive
                    ? 'bg-primary-muted text-primary-bright'
                    : 'bg-elevated text-muted'
                }`}
              >
                {item.count}
              </span>
            )}
            {isActive && (
              <span
                className="absolute inset-x-0 bottom-0 h-0.5 rounded-t-full bg-primary"
                aria-hidden="true"
              />
            )}
          </button>
        );
      })}
    </div>
  );
};
