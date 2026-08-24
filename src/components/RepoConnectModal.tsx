'use client';

import React, { useState } from 'react';
import { useAI } from '@/context/AIContext';

interface RepoConnectModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function RepoConnectModal({ isOpen, onClose }: RepoConnectModalProps) {
  const { connectRepository, isLoading } = useAI();
  const [customUrl, setCustomUrl] = useState('');
  const [selectedPreset, setSelectedPreset] = useState<string>('kubernetes/custom-controller');

  if (!isOpen) return null;

  const presets = [
    {
      id: "kubernetes/custom-controller",
      name: "Kubernetes Sample Controller",
      badge: "Go • 3 Files",
      desc: "Topological walkthrough: types.go → controller.go (reconciliation loop) → main.go",
    },
    {
      id: "kubeflow/mcp-server",
      name: "Kubeflow MCP Server",
      badge: "Python • FastMCP",
      desc: "AI Agent airlock architecture: discovery.py → server.py → lifecycle.py",
    },
  ];

  const handleConnectPreset = async (presetId: string) => {
    await connectRepository(presetId);
    onClose();
  };

  const handleConnectCustom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customUrl.trim()) return;
    await connectRepository(customUrl.trim());
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-xl bg-background border border-border rounded-2xl shadow-2xl p-6 overflow-hidden">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-border">
          <div>
            <h3 className="text-lg font-bold text-foreground">
              Connect a GitHub Repository
            </h3>
            <p className="text-xs text-text-muted mt-0.5">
              Turn any codebase into an interactive, line-by-line guided masterclass
            </p>
          </div>
          <button onClick={onClose} className="text-text-muted hover:text-foreground p-1 rounded-lg">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Preset Options */}
        <div className="my-5 space-y-3">
          <label className="text-[11px] font-semibold text-text-muted uppercase tracking-wider">
            Curated Open-Source Presets
          </label>
          <div className="grid grid-cols-1 gap-2.5">
            {presets.map((p) => (
              <div
                key={p.id}
                onClick={() => handleConnectPreset(p.id)}
                className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                  selectedPreset === p.id 
                    ? 'border-primary bg-primary/5 shadow-xs' 
                    : 'border-border bg-card/40 hover:border-border-hover hover:bg-card'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-foreground">{p.name}</span>
                  <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-primary/10 text-primary">
                    {p.badge}
                  </span>
                </div>
                <p className="text-xs text-text-muted mt-1">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Custom URL Ingestion */}
        <form onSubmit={handleConnectCustom} className="pt-3 border-t border-border space-y-3">
          <label className="text-[11px] font-semibold text-text-muted uppercase tracking-wider block">
            Or Ingest Custom GitHub Repository
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="https://github.com/owner/repository"
              value={customUrl}
              onChange={(e) => setCustomUrl(e.target.value)}
              className="flex-1 px-3.5 py-2.5 rounded-xl border border-border bg-card text-xs text-foreground placeholder:text-text-muted/60 outline-none focus:border-primary"
            />
            <button
              type="submit"
              disabled={isLoading || !customUrl.trim()}
              className="px-4 py-2.5 rounded-xl bg-primary text-white text-xs font-semibold hover:bg-primary-dark transition-colors disabled:opacity-50"
            >
              {isLoading ? 'Analyzing...' : 'Ingest & Start'}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
}
