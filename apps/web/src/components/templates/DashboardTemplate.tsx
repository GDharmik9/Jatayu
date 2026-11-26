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
      {navbar}
      <main className="max-w-5xl mx-auto px-4 pt-6 space-y-6">
        {hero}
        {children}
      </main>
      {drawer}
      {bottomBar}
    </div>
  );
}
