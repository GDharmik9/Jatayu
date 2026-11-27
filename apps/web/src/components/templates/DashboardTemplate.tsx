"use client";

import type { ReactNode } from "react";

interface DashboardTemplateProps {
  navbar: ReactNode;
  hero: ReactNode;
  children: ReactNode;
  drawer?: ReactNode;
  bottomBar?: ReactNode;
}

export function DashboardTemplate({
  navbar,
  hero,
  children,
  drawer,
  bottomBar,
}: DashboardTemplateProps) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-16">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-3 focus:py-2 focus:rounded-lg focus:bg-slate-900 focus:text-white focus:text-xs focus:font-bold"
      >
        Skip to main content
      </a>
      {navbar}
      <main id="main-content" className="max-w-5xl mx-auto px-4 pt-6 space-y-6">
        {hero}
        {children}
      </main>
      {drawer}
      {bottomBar}
    </div>
  );
}
