import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';

export const AppShell: React.FC = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="flex min-h-screen w-full bg-deep text-foreground">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          sidebarCollapsed={sidebarCollapsed}
          onToggleSidebar={() => setSidebarCollapsed((prev) => !prev)}
        />

        <main className="flex-1 w-full px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
          <div className="mx-auto w-full max-w-[1440px]">
            <Outlet />
          </div>
        </main>

        <footer className="mt-auto border-t border-border-subtle bg-charcoal/60 px-4 py-4 sm:px-6 lg:px-8">
          <div className="mx-auto flex w-full max-w-[1440px] flex-col items-center justify-between gap-2 text-xs text-muted sm:flex-row">
            <span className="font-mono">
              © {new Date().getFullYear()}{' '}
              <span className="font-semibold text-foreground">SOLVE<span className="text-primary">X</span></span>
              {' · '}THINK. CODE. SOLVE.
            </span>
            <span>
              Developed and Designed by{' '}
              <strong className="font-semibold text-foreground hover:text-primary-bright transition-colors">
                Uotham Samir
              </strong>
            </span>
          </div>
        </footer>
      </div>
    </div>
  );
};
