"use client";

import type { ReactNode } from "react";

export interface TabOption<T extends string> {
  id: T;
  label: string;
}

interface TabPanelTemplateProps<T extends string> {
  tabs: readonly TabOption<T>[];
  activeTab: T;
  onTabChange: (tab: T) => void;
  loading?: boolean;
  hasData: boolean;
  loadingMessage?: string;
  children: ReactNode;
}

export function TabPanelTemplate<T extends string>({
  tabs,
  activeTab,
  onTabChange,
  loading = false,
  hasData,
  loadingMessage = "🦅 Jatayu is analyzing atmospheric boundary layers and crafting your household shield...",
  children,
}: TabPanelTemplateProps<T>) {
  return (
    <>
      <div
        role="tablist"
        aria-label="Jatayu Dashboard Sections"
        className="flex gap-2 overflow-x-auto border-b border-slate-200 pb-2"
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            id={`tab-${tab.id}`}
            role="tab"
            type="button"
            aria-selected={activeTab === tab.id}
            aria-controls={`tabpanel-${tab.id}`}
            onClick={() => onTabChange(tab.id)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap transition cursor-pointer ${
              activeTab === tab.id
                ? "bg-slate-900 text-white shadow-xs"
                : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading && !hasData ? (
        <div
          role="status"
          aria-live="polite"
          className="p-12 text-center bg-white rounded-2xl border border-slate-200 animate-pulse"
        >
          <p className="text-slate-600 font-medium">{loadingMessage}</p>
        </div>
      ) : (
        <div
          role="tabpanel"
          id={`tabpanel-${activeTab}`}
          aria-labelledby={`tab-${activeTab}`}
        >
          {children}
        </div>
      )}
    </>
  );
}
