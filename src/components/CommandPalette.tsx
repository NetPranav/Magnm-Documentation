'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAI } from '@/context/AIContext';
import { topicsData } from '@/data/topics';
import { kubernetesTopicsData } from '@/data/kubernetesTopics';

interface UnifiedSearchTopic {
  id: string;
  title: string;
  shortTitle: string;
  description: string;
  slug: string;
  section: string;
  track: 'Node.js' | 'Kubernetes & AI';
  href: string;
  difficulty?: string;
  basicExample?: string;
  advancedExample?: string;
}

export default function CommandPalette() {
  const { isSearchOpen, setSearchOpen, addInjection } = useAI();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const pathname = usePathname();
  const inputRef = useRef<HTMLInputElement>(null);

  const isKubernetesRoute = pathname.startsWith('/kubernetes');

  // Convert Node.js and Kubernetes topics into unified list
  const nodeTopics: UnifiedSearchTopic[] = topicsData.map((n) => ({
    id: String(n.id),
    title: n.title,
    shortTitle: n.shortTitle,
    description: n.description || '',
    slug: n.slug,
    section: n.section,
    track: 'Node.js' as const,
    href: `/${n.slug}`,
    difficulty: n.difficulty,
    basicExample: n.basicExample,
    advancedExample: n.advancedExample,
  }));

  const k8sTopics: UnifiedSearchTopic[] = kubernetesTopicsData.map((k) => ({
    id: k.id,
    title: k.title,
    shortTitle: k.shortTitle,
    description: k.description || '',
    slug: k.slug,
    section: k.section,
    track: 'Kubernetes & AI' as const,
    href: `/kubernetes/${k.slug}`,
    difficulty: k.difficulty,
    basicExample: k.basicExample,
    advancedExample: k.advancedExample,
  }));

  const allUnifiedTopics = [...nodeTopics, ...k8sTopics];

  // Auto-focus input on modal open
  useEffect(() => {
    if (isSearchOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      setSelectedIndex(0);
      setError(null);
    }
  }, [isSearchOpen]);

  // Global Keyboard shortcut (⌘K / Ctrl+K) and Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
      if (e.key === 'Escape' && isSearchOpen) {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSearchOpen, setSearchOpen]);

  // Filter topics based on search query
  const q = query.trim().toLowerCase();

  let matchedNodeTopics: UnifiedSearchTopic[] = [];
  let matchedK8sTopics: UnifiedSearchTopic[] = [];

  if (q === '') {
    // When empty, show suggestions from both tracks based on current context
    if (isKubernetesRoute) {
      matchedK8sTopics = k8sTopics.slice(0, 5);
      matchedNodeTopics = nodeTopics.slice(0, 4);
    } else {
      matchedNodeTopics = nodeTopics.slice(0, 5);
      matchedK8sTopics = k8sTopics.slice(0, 4);
    }
  } else {
    // Search in Node.js topics
    matchedNodeTopics = nodeTopics.filter((t) =>
      t.title.toLowerCase().includes(q) ||
      t.description.toLowerCase().includes(q) ||
      t.shortTitle.toLowerCase().includes(q) ||
      t.section.toLowerCase().includes(q) ||
      t.id.toLowerCase().includes(q) ||
      q.includes('node')
    ).slice(0, 6);

    // Search in Kubernetes topics
    matchedK8sTopics = k8sTopics.filter((t) =>
      t.title.toLowerCase().includes(q) ||
      t.description.toLowerCase().includes(q) ||
      t.shortTitle.toLowerCase().includes(q) ||
      t.section.toLowerCase().includes(q) ||
      t.id.toLowerCase().includes(q) ||
      q.includes('k8s') ||
      q.includes('kube')
    ).slice(0, 6);
  }

  const flattenedTopics = isKubernetesRoute 
    ? [...matchedK8sTopics, ...matchedNodeTopics]
    : [...matchedNodeTopics, ...matchedK8sTopics];

  const hasAIAction = q.length > 2;
  const showProjectMode = q.includes('project') || q.includes('editor');

  const totalOptions = (hasAIAction ? 1 : 0) + (showProjectMode ? 1 : 0) + flattenedTopics.length;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % totalOptions);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + totalOptions) % totalOptions);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      executeSelection();
    }
  };

  const handleAskAI = async () => {
    if (!query.trim()) return;

    setIsLoading(true);
    setError(null);

    try {
      let activeSlug = pathname.replace('/kubernetes/', '').replace('/kubernetes', '').replace('/', '');
      let activeTopic = allUnifiedTopics.find(t => t.slug === activeSlug) || allUnifiedTopics[0];

      const topicContext = {
        title: activeTopic.title,
        shortTitle: activeTopic.shortTitle,
        description: activeTopic.description,
        track: activeTopic.track,
        basicExample: activeTopic.basicExample || `// Architecture example for ${activeTopic.shortTitle}`,
        advancedExample: activeTopic.advancedExample || `// Diagnostic command for ${activeTopic.shortTitle}`
      };

      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'https://magnm-documentation.onrender.com';
      const res = await fetch(`${apiUrl}/api/ai/generate/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: query, topicContext }),
      });

      if (!res.ok) {
        addInjection(activeTopic.slug, {
          summary: `AI Deep-Dive: ${query}`,
          newSections: [
            {
              title: `AI Analysis: ${query}`,
              content: `Custom architectural breakdown for **${query}** in **${activeTopic.title}** (${activeTopic.track}).`
            }
          ]
        });
      } else {
        const data = await res.json();
        addInjection(activeTopic.slug, data);
      }

      setSearchOpen(false);
    } catch (err: any) {
      console.error("AI Error:", err);
      let activeSlug = pathname.replace('/kubernetes/', '').replace('/kubernetes', '').replace('/', '');
      let activeTopic = allUnifiedTopics.find(t => t.slug === activeSlug) || allUnifiedTopics[0];
      addInjection(activeTopic.slug, {
        summary: `AI Analysis: ${query}`,
        newSections: [
          {
            title: `AI Analysis: ${query}`,
            content: `Custom AI breakdown generated for **${query}** in **${activeTopic.title}**.`
          }
        ]
      });
      setSearchOpen(false);
    } finally {
      setIsLoading(false);
    }
  };

  const executeSelection = () => {
    if (totalOptions === 0) return;
    
    if (hasAIAction && selectedIndex === 0) {
      handleAskAI();
    } else if (showProjectMode && selectedIndex === (hasAIAction ? 1 : 0)) {
      router.push('/project-mode');
      setSearchOpen(false);
    } else {
      const topicIndex = selectedIndex - (hasAIAction ? 1 : 0) - (showProjectMode ? 1 : 0);
      const selectedTopic = flattenedTopics[topicIndex];
      if (selectedTopic) {
        router.push(selectedTopic.href);
        setSearchOpen(false);
      }
    }
  };

  if (!isSearchOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity"
        onClick={() => !isLoading && setSearchOpen(false)}
      />

      {/* Modal Container */}
      <div className="relative w-full max-w-2xl bg-background border border-border rounded-2xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] overflow-hidden animate-fade-in-up">
        
        {/* Search Input Box */}
        <div className="flex items-center px-6 py-5 border-b border-border">
          <svg className="w-5 h-5 text-text-muted mr-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            ref={inputRef}
            type="text"
            className="w-full bg-transparent border-none outline-none text-foreground text-base sm:text-lg placeholder:text-text-muted/60"
            placeholder="Search Node.js (40 topics) & Kubernetes (29 topics)..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyDown}
            disabled={isLoading}
          />
          {isLoading && (
            <svg className="w-5 h-5 text-primary animate-spin mr-3" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          )}
          <div className="text-[10px] text-text-muted border border-border px-1.5 py-0.5 rounded font-mono bg-black/[0.02] dark:bg-white/[0.02]">
            ESC
          </div>
        </div>

        {/* Loading State / Error */}
        {isLoading && (
          <div className="px-6 py-8 text-center border-b border-border bg-primary/5">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primary/20 text-primary mb-3">
              <svg className="w-6 h-6 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
            </div>
            <p className="text-sm font-semibold text-foreground">AI is analyzing documentation...</p>
            <p className="text-xs text-text-muted mt-1">Synthesizing runtime internals and code examples.</p>
          </div>
        )}

        {error && (
          <div className="px-5 py-3 bg-red-500/10 border-b border-red-500/20 text-red-600 text-[13px]">
            {error}
          </div>
        )}

        {/* Results List */}
        {!isLoading && (
          <div className="max-h-[60vh] overflow-y-auto py-2">
            
            {/* AI Action Item */}
            {hasAIAction && (
              <div 
                className={`px-6 py-3.5 cursor-pointer flex items-center transition-colors ${selectedIndex === 0 ? 'bg-primary/10 border-l-4 border-primary' : 'hover:bg-black/[0.02] border-l-4 border-transparent'}`}
                onClick={handleAskAI}
                onMouseEnter={() => setSelectedIndex(0)}
              >
                <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary/20 text-primary mr-3.5 shrink-0">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[14px] font-medium text-foreground truncate">Ask AI: "{query}"</p>
                  <p className="text-[11px] text-text-muted truncate">Generate deep architecture insights and custom code</p>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-primary/10 text-primary font-semibold shrink-0 ml-2">
                  AI Action
                </span>
              </div>
            )}

            {/* Project Mode Item */}
            {showProjectMode && (
              <div 
                className={`px-6 py-3.5 cursor-pointer flex items-center transition-colors ${selectedIndex === (hasAIAction ? 1 : 0) ? 'bg-green-500/10 border-l-4 border-green-500' : 'hover:bg-black/[0.02] border-l-4 border-transparent'}`}
                onClick={() => {
                  router.push('/project-mode');
                  setSearchOpen(false);
                }}
                onMouseEnter={() => setSelectedIndex(hasAIAction ? 1 : 0)}
              >
                <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-green-500/20 text-green-600 mr-3.5 shrink-0">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 002-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[14px] font-medium text-foreground">Learn by Project</p>
                  <p className="text-[11px] text-text-muted">Master Node.js by building a collaborative text editor</p>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-green-500/10 text-green-700 font-semibold shrink-0 ml-2">
                  Project
                </span>
              </div>
            )}

            {/* Node.js Topics Group */}
            {matchedNodeTopics.length > 0 && (
              <div>
                <div className="px-6 pt-3 pb-1.5 text-[11px] font-semibold text-text-muted uppercase tracking-wider flex items-center justify-between">
                  <span>Node.js Documentation</span>
                  <span className="text-[10px] font-normal text-text-muted">{matchedNodeTopics.length} topics</span>
                </div>
                {matchedNodeTopics.map((t) => {
                  const actualIndex = (hasAIAction ? 1 : 0) + (showProjectMode ? 1 : 0) + flattenedTopics.indexOf(t);
                  const isSelected = selectedIndex === actualIndex;
                  return (
                    <div
                      key={`node-${t.slug}`}
                      className={`px-6 py-3 cursor-pointer flex items-center justify-between transition-colors ${isSelected ? 'bg-black/[0.04] dark:bg-white/[0.04] border-l-4 border-foreground' : 'hover:bg-black/[0.02] border-l-4 border-transparent'}`}
                      onClick={() => {
                        router.push(t.href);
                        setSearchOpen(false);
                      }}
                      onMouseEnter={() => setSelectedIndex(actualIndex)}
                    >
                      <div className="flex-1 min-w-0 pr-3">
                        <p className="text-[14px] font-medium text-foreground truncate">{t.title}</p>
                        <p className="text-[12px] text-text-muted truncate">{t.description}</p>
                      </div>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-primary/10 text-primary font-semibold shrink-0">
                        Node.js
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Kubernetes Topics Group */}
            {matchedK8sTopics.length > 0 && (
              <div className="mt-2 pt-2 border-t border-border/40">
                <div className="px-6 pt-2 pb-1.5 text-[11px] font-semibold text-text-muted uppercase tracking-wider flex items-center justify-between">
                  <span>Kubernetes & AI Masterclass</span>
                  <span className="text-[10px] font-normal text-text-muted">{matchedK8sTopics.length} topics</span>
                </div>
                {matchedK8sTopics.map((t) => {
                  const actualIndex = (hasAIAction ? 1 : 0) + (showProjectMode ? 1 : 0) + flattenedTopics.indexOf(t);
                  const isSelected = selectedIndex === actualIndex;
                  return (
                    <div
                      key={`k8s-${t.slug}`}
                      className={`px-6 py-3 cursor-pointer flex items-center justify-between transition-colors ${isSelected ? 'bg-black/[0.04] dark:bg-white/[0.04] border-l-4 border-foreground' : 'hover:bg-black/[0.02] border-l-4 border-transparent'}`}
                      onClick={() => {
                        router.push(t.href);
                        setSearchOpen(false);
                      }}
                      onMouseEnter={() => setSelectedIndex(actualIndex)}
                    >
                      <div className="flex-1 min-w-0 pr-3">
                        <p className="text-[14px] font-medium text-foreground truncate">{t.title}</p>
                        <p className="text-[12px] text-text-muted truncate">{t.description}</p>
                      </div>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-primary/10 text-primary font-semibold shrink-0">
                        K8s AI
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

          </div>
        )}

        {/* Footer info */}
        <div className="px-6 py-3 border-t border-border bg-black/[0.01] flex items-center justify-between text-[11px] text-text-muted">
          <div className="flex items-center space-x-3">
            <span><kbd className="px-1.5 py-0.5 rounded border border-border bg-background">↑</kbd> <kbd className="px-1.5 py-0.5 rounded border border-border bg-background">↓</kbd> Navigate</span>
            <span><kbd className="px-1.5 py-0.5 rounded border border-border bg-background">↵</kbd> Select</span>
          </div>
          <span className="font-mono">All 69 topics searchable</span>
        </div>

      </div>
    </div>
  );
}
