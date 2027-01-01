import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Flame,
  Sun,
  Moon,
  LogOut,
  User as UserIcon,
  Settings,
  ChevronDown,
  TrendingUp,
} from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { useProgress } from '../../contexts/ProgressContext';
import { SolvexLogo } from '../brand/SolvexLogo';

export interface HeaderProps {
  onOpenMobileMenu: () => void;
  sidebarCollapsed: boolean;
  onToggleSidebar: () => void;
}

const ROUTE_TITLES: Array<{ match: (path: string) => boolean; title: string }> = [
  { match: (p) => p === '/', title: 'Dashboard' },
  { match: (p) => p.startsWith('/paths'), title: 'Learning Paths' },
  { match: (p) => p.startsWith('/concepts'), title: 'All Concepts' },
  { match: (p) => p.startsWith('/problems/'), title: 'Problem Workspace' },
  { match: (p) => p.startsWith('/problems'), title: 'Practice Problems' },
  { match: (p) => p.startsWith('/playground'), title: 'Code Playground' },
  { match: (p) => p.startsWith('/leaderboard'), title: 'Leaderboard' },
  { match: (p) => p.startsWith('/progress'), title: 'My Progress' },
  { match: (p) => p.startsWith('/achievements'), title: 'Achievements' },
  { match: (p) => p.startsWith('/settings'), title: 'Settings' },
];

function getPageTitle(pathname: string): string {
  const found = ROUTE_TITLES.find((r) => r.match(pathname));
  return found?.title ?? 'SOLVEX';
}

export const Header: React.FC<HeaderProps> = ({
  onOpenMobileMenu,
  sidebarCollapsed,
  onToggleSidebar,
}) => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const auth = useAuth();
  const progressCtx = useProgress();

  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const pageTitle = getPageTitle(pathname);
  const rawProgress = progressCtx?.progress as
    | { streak?: number; streakDays?: number; xp?: number; totalXp?: number }
    | undefined;
  const streakCount = rawProgress?.streakDays ?? rawProgress?.streak ?? 0;
  const xpCount = rawProgress?.totalXp ?? rawProgress?.xp ?? 0;

  const user = auth?.user ?? null;
  const isAuthenticated = Boolean(auth?.isAuthenticated && user);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        navigate('/problems');
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [navigate]);

  const handleSignOut = async () => {
    setMenuOpen(false);
    try {
      await auth?.signOutUser?.();
      navigate('/login');
    } catch {
      navigate('/login');
    }
  };

  const initials = user?.displayName
    ? user.displayName
        .split(' ')
        .map((n) => n[0])
        .slice(0, 2)
        .join('')
        .toUpperCase()
    : 'SX';

  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-border bg-charcoal/95 px-4 backdrop-blur-md sm:px-6">
      {/* Left: Mobile Menu + Desktop Sidebar Open/Close Toggle + Dynamic Page Title */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-elevated text-secondary hover:bg-hover hover:text-foreground lg:hidden cursor-pointer"
        >
          <Menu className="h-4.5 w-4.5" />
        </button>

        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label={sidebarCollapsed ? 'Open sidebar' : 'Close sidebar'}
          title={sidebarCollapsed ? 'Open sidebar' : 'Close sidebar'}
          className="hidden lg:inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-elevated text-secondary hover:border-primary/50 hover:bg-hover hover:text-foreground cursor-pointer"
        >
          {sidebarCollapsed ? (
            <PanelLeftOpen className="h-4 w-4 text-primary-bright" />
          ) : (
            <PanelLeftClose className="h-4 w-4" />
          )}
        </button>

        <Link to="/" className="inline-flex shrink-0 lg:hidden">
          <SolvexLogo variant="symbol" size="sm" />
        </Link>

        <div className="min-w-0">
          <h1 className="truncate text-base font-semibold tracking-tight text-foreground sm:text-lg">
            {pageTitle}
          </h1>
        </div>
      </div>

      {/* Right: Search Shortcut, Streak, Theme Toggle, User Menu */}
      <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
        {/* Go to Problems Search Button */}
        <Link
          to="/problems"
          className="hidden md:inline-flex h-9 items-center gap-2 rounded-lg border border-primary/35 bg-primary-muted px-3.5 text-xs font-semibold text-primary-bright hover:bg-primary hover:text-white transition-colors cursor-pointer"
          aria-label="Go to Practice Problems"
          title="Go to Practice Problems (Ctrl+K)"
        >
          <Search className="h-3.5 w-3.5" />
          <span>Search Problems</span>
          <kbd className="rounded border border-current/25 bg-black/15 px-1.5 py-0.5 font-mono text-[10px]">
            Ctrl K
          </kbd>
        </Link>

        <Link
          to="/problems"
          aria-label="Go to Practice Problems"
          title="Go to Practice Problems"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-primary/35 bg-primary-muted text-primary-bright hover:bg-primary hover:text-white transition-colors md:hidden cursor-pointer"
        >
          <Search className="h-4 w-4" />
        </Link>

        {/* Streak Badge */}
        <Link
          to="/progress"
          title={`${streakCount} day streak · ${xpCount} XP`}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-elevated px-2.5 text-xs font-semibold text-foreground hover:border-primary/40"
        >
          <Flame
            className={`h-3.5 w-3.5 ${
              streakCount > 0 ? 'text-primary-bright' : 'text-muted'
            }`}
          />
          <span className="font-mono">{streakCount}</span>
        </Link>

        {/* Theme Toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-elevated text-secondary hover:bg-hover hover:text-foreground cursor-pointer"
        >
          {theme === 'dark' ? (
            <Sun className="h-4 w-4" />
          ) : (
            <Moon className="h-4 w-4" />
          )}
        </button>

        {/* User Menu / Sign In */}
        {isAuthenticated && user ? (
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-border bg-elevated pl-1.5 pr-2.5 text-xs font-medium text-foreground hover:bg-hover cursor-pointer"
            >
              <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-primary text-[11px] font-bold text-white">
                {initials}
              </span>
              <span className="hidden max-w-[110px] truncate sm:inline">
                {user.displayName || user.username}
              </span>
              <ChevronDown className="h-3.5 w-3.5 text-muted" />
            </button>

            {menuOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-56 rounded-xl border border-border bg-card p-1.5 shadow-xl shadow-[var(--color-shadow)] animate-fade-in"
              >
                <div className="border-b border-border-subtle px-2.5 py-2">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {user.displayName}
                  </p>
                  <p className="truncate text-xs text-muted">{user.email}</p>
                  <div className="mt-1.5 flex items-center gap-2 text-[11px] font-mono text-secondary">
                    <span className="text-primary-bright">{xpCount} XP</span>
                  </div>
                </div>

                <div className="py-1">
                  <Link
                    to="/progress"
                    role="menuitem"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-secondary hover:bg-hover hover:text-foreground"
                  >
                    <TrendingUp className="h-3.5 w-3.5" />
                    My Progress
                  </Link>
                  <Link
                    to="/settings"
                    role="menuitem"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-secondary hover:bg-hover hover:text-foreground"
                  >
                    <Settings className="h-3.5 w-3.5" />
                    Settings
                  </Link>
                </div>

                <div className="border-t border-border-subtle pt-1">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleSignOut}
                    className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-danger hover:bg-[var(--color-danger-muted)] cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <Link
            to="/login"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3.5 text-xs font-semibold text-white hover:bg-primary-bright transition-colors whitespace-nowrap"
          >
            <UserIcon className="h-3.5 w-3.5" />
            <span>Sign In</span>
          </Link>
        )}
      </div>
    </header>
  );
};
