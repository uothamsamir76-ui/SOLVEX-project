import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Route,
  BookOpen,
  Code2,
  Terminal,
  Trophy,
  TrendingUp,
  Award,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from 'lucide-react';
import { SolvexLogo } from '../brand/SolvexLogo';

export interface NavItem {
  label: string;
  to: string;
  icon: React.FC<{ className?: string }>;
  end?: boolean;
}

export const SOLVEX_NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', to: '/', icon: LayoutDashboard, end: true },
  { label: 'Learning Paths', to: '/paths', icon: Route },
  { label: 'All Concepts', to: '/concepts', icon: BookOpen },
  { label: 'Practice Problems', to: '/problems', icon: Code2 },
  { label: 'Code Playground', to: '/playground', icon: Terminal },
  { label: 'Leaderboard', to: '/leaderboard', icon: Trophy },
  { label: 'My Progress', to: '/progress', icon: TrendingUp },
  { label: 'Achievements', to: '/achievements', icon: Award },
  { label: 'Settings', to: '/settings', icon: Settings },
];

export interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) => {
  const renderNavLinks = (isCollapsed: boolean, onNavigate?: () => void) => (
    <nav aria-label="Primary navigation" className="flex flex-1 flex-col gap-1 overflow-y-auto px-2.5 py-3">
      {SOLVEX_NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onNavigate}
            title={isCollapsed ? item.label : undefined}
            className={({ isActive }) =>
              `group relative flex items-center rounded-lg text-sm font-medium transition-all duration-150 ${
                isCollapsed
                  ? 'h-10 w-10 mx-auto justify-center'
                  : 'h-10 gap-3 px-3'
              } ${
                isActive
                  ? isCollapsed
                    ? 'bg-primary-muted text-primary-bright ring-1 ring-[var(--color-accent-border)]'
                    : 'bg-primary-muted text-primary-bright border-l-2 border-primary pl-[10px]'
                  : 'text-secondary hover:bg-hover hover:text-foreground border-l-2 border-transparent'
              }`
            }
          >
            <Icon className="h-[18px] w-[18px] shrink-0 transition-transform duration-150 group-hover:scale-[1.04]" />
            {!isCollapsed && <span className="truncate">{item.label}</span>}
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside
        className={`hidden lg:flex shrink-0 flex-col sticky top-0 h-screen border-r border-border bg-charcoal transition-[width] duration-200 ease-out z-30 ${
          collapsed ? 'w-[72px]' : 'w-60'
        }`}
      >
        {/* Brand Header */}
        <div
          className={`flex h-16 shrink-0 items-center border-b border-border-subtle ${
            collapsed ? 'justify-center px-2' : 'justify-between px-4'
          }`}
        >
          <Link
            to="/"
            onClick={collapsed ? onToggleCollapse : undefined}
            title={collapsed ? 'SOLVEX (click to expand sidebar)' : 'SOLVEX'}
            className="inline-flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 rounded-lg"
          >
            <SolvexLogo
              variant={collapsed ? 'symbol' : 'compact'}
              size={collapsed ? 'sm' : 'sm'}
            />
          </Link>
          {!collapsed && (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted hover:bg-hover hover:text-foreground cursor-pointer"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          )}
        </div>

        {renderNavLinks(collapsed)}

        {/* Footer */}
        <div className="shrink-0 border-t border-border-subtle p-2.5">
          {collapsed ? (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Expand sidebar"
              title="Expand sidebar"
              className="mx-auto flex h-9 w-9 items-center justify-center rounded-lg text-muted hover:bg-hover hover:text-foreground cursor-pointer"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
          ) : (
            <div className="flex items-center justify-between px-2 py-1.5">
              <div className="min-w-0">
                <p className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-muted truncate">
                  Think. Code. Solve.
                </p>
                <p className="mt-0.5 text-[11px] text-muted/80">
                  SOLVEX v1.0
                </p>
              </div>
              <span
                className="h-2 w-2 shrink-0 rounded-full bg-primary"
                aria-hidden="true"
              />
            </div>
          )}
        </div>
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-[2px] animate-fade-in"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex h-full w-64 max-w-[82vw] flex-col border-r border-border bg-charcoal shadow-2xl animate-fade-in">
            <div className="flex h-16 shrink-0 items-center justify-between border-b border-border-subtle px-4">
              <Link to="/" onClick={onCloseMobile} className="inline-flex items-center">
                <SolvexLogo variant="compact" size="sm" />
              </Link>
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close navigation menu"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-hover hover:text-foreground cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {renderNavLinks(false, onCloseMobile)}

            <div className="shrink-0 border-t border-border-subtle px-4 py-3">
              <p className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-muted">
                Think. Code. Solve.
              </p>
              <p className="mt-0.5 text-[11px] text-muted/80">SOLVEX v1.0</p>
            </div>
          </aside>
        </div>
      )}
    </>
  );
};
