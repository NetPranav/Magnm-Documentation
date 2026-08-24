'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import SearchTrigger from '@/components/SearchTrigger';

export default function Navbar() {
  const pathname = usePathname();
  const isKubernetes = pathname.startsWith('/kubernetes');

  const tracks = [
    { 
      name: "Node.js", 
      href: "/", 
      active: !isKubernetes,
    },
    { 
      name: "Kubernetes & AI", 
      href: "/kubernetes", 
      active: isKubernetes,
    },
    { name: "Python", href: "#", active: false },
    { name: "Go", href: "#", active: false },
    { name: "Rust", href: "#", active: false },
  ];

  return (
    <header className="h-14 shrink-0 border-b border-border bg-background/95 backdrop-blur-md sticky top-0 z-50 transition-colors">
      <div className="max-w-[1440px] w-full mx-auto flex items-center justify-between h-full px-4 sm:px-6">
        
        {/* Stylish Magnm Documentation Brand */}
        <Link 
          href="/" 
          className="flex items-center ml-10 lg:ml-0 shrink-0 group transition-transform active:scale-98"
        >
          <span className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-foreground uppercase group-hover:text-primary transition-colors">
            Magnm
          </span>
          <span className="text-text-muted text-[13px] sm:text-[14px] ml-2 font-light tracking-widest uppercase hidden sm:inline border-l border-border pl-2.5">
            Documentation
          </span>
        </Link>

        {/* Track Switcher Tabs */}
        <nav className="ml-3 sm:ml-10 flex items-center h-full space-x-1 sm:space-x-2 overflow-x-auto no-scrollbar py-2">
          {tracks.map((track) => (
            <Link
              key={track.name}
              href={track.href}
              className={`px-3.5 sm:px-4 py-1 text-[12px] sm:text-[13px] font-medium rounded-full transition-all duration-200 whitespace-nowrap shrink-0 flex items-center space-x-1.5 ${
                track.active
                  ? isKubernetes
                    ? "bg-blue-500/15 text-blue-800 dark:text-blue-300 font-semibold shadow-xs border border-blue-500/30"
                    : "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 font-semibold shadow-xs border border-emerald-500/30"
                  : "text-text-muted hover:text-foreground hover:bg-black/[0.04] dark:hover:bg-white/[0.04]"
              }`}
            >
              <span>{track.name}</span>
              {track.active && (
                <span className={`w-1.5 h-1.5 rounded-full ${isKubernetes ? 'bg-blue-500' : 'bg-emerald-500'} animate-pulse`} />
              )}
            </Link>
          ))}
        </nav>

        {/* Search & Command Palette Trigger */}
        <div className="ml-3 flex items-center space-x-3 shrink-0">
          <div className="w-auto sm:w-64 max-w-xs">
            <SearchTrigger />
          </div>
        </div>

      </div>
    </header>
  );
}
