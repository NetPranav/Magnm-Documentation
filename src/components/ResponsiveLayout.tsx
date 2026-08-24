'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { usePathname } from 'next/navigation';
import { useAI } from '@/context/AIContext';

interface ResponsiveLayoutProps {
  leftSidebar: React.ReactNode;
  rightSidebar: React.ReactNode;
  children: React.ReactNode;
}

export default function ResponsiveLayout({
  leftSidebar,
  rightSidebar,
  children,
}: ResponsiveLayoutProps) {
  const { isSearchOpen } = useAI();
  const pathname = usePathname();
  const isProjectMode = pathname === '/project-mode';

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const touchRef = useRef({ startX: 0, startY: 0 });

  // If in project mode, render full-bleed IDE layout without documentation sidebars
  if (isProjectMode) {
    return (
      <div className="flex-1 w-full h-[calc(100vh-3.5rem)] overflow-hidden flex flex-col bg-[#181818]">
        {children}
      </div>
    );
  }

  return (
    <div className="flex flex-1 max-w-[1400px] w-full mx-auto relative overflow-hidden">
      {/* ── Mobile Hamburger ── */}
      <button
        onClick={() => setSidebarOpen((v) => !v)}
        className="lg:hidden fixed top-3 left-3 z-[60] p-2 rounded-lg bg-background/80 backdrop-blur-sm border border-border hover:bg-sidebar transition-colors"
        aria-label="Toggle navigation"
      >
        <svg
          className="w-5 h-5 text-foreground"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          {sidebarOpen ? (
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.8}
              d="M6 18L18 6M6 6l12 12"
            />
          ) : (
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.8}
              d="M4 6h16M4 12h12M4 18h8"
            />
          )}
        </svg>
      </button>

      {/* ── Backdrop ── */}
      <div
        className={`lg:hidden fixed inset-0 bg-black/15 backdrop-blur-[2px] z-40 transition-opacity duration-300 ${
          sidebarOpen
            ? 'opacity-100 pointer-events-auto'
            : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setSidebarOpen(false)}
      />

      {/* ── Left Sidebar ── */}
      <aside
        className={`
          absolute lg:static top-0 left-0 bottom-0
          w-[280px] lg:w-64
          h-full
          bg-sidebar border-r border-border
          z-50 lg:z-auto
          transform transition-transform duration-300 ease-out
          overflow-hidden shrink-0 flex flex-col
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        {leftSidebar}
      </aside>

      {/* ── Main Content ── */}
      <main 
        className={`flex-1 ${isSearchOpen ? 'overflow-hidden' : 'overflow-y-auto'} overscroll-contain px-5 sm:px-8 lg:px-10 py-8 lg:py-12 min-w-0 h-full relative`}
        onScroll={(e) => {
          const target = e.target as HTMLElement;
          const { scrollTop, scrollHeight, clientHeight } = target;
          const maxScroll = scrollHeight - clientHeight;
          const percentage = maxScroll > 0 ? (scrollTop / maxScroll) * 100 : 0;
          setScrollProgress(percentage);
        }}
      >
        {/* Scroll Progress Bar */}
        <div className="fixed top-0 left-0 lg:left-64 xl:right-56 h-[3px] z-[60] bg-black/5 dark:bg-white/5 pointer-events-none" style={{ right: 0 }}>
          <div 
            className="h-full bg-primary transition-all duration-150 ease-out" 
            style={{ width: `${scrollProgress}%` }}
          />
        </div>

        {children}
      </main>

      {/* ── Right Sidebar — desktop only ── */}
      <aside className="hidden xl:block w-56 h-full overflow-y-auto overscroll-contain border-l border-border bg-sidebar px-5 py-8 shrink-0">
        {rightSidebar}
      </aside>
    </div>
  );
}
