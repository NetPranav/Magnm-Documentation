'use client';

import React from 'react';
import { useAI } from '@/context/AIContext';

interface RepoResumeModalProps {
  isOpen: boolean;
  onContinue: () => void;
  onOpenConnectModal: () => void;
  onClose: () => void;
}

export default function RepoResumeModal({
  isOpen,
  onContinue,
  onOpenConnectModal,
  onClose,
}: RepoResumeModalProps) {
  const { connectedRepo, repoProgress } = useAI();

  if (!isOpen || !connectedRepo) return null;

  const totalFiles = connectedRepo.file_tree.length;
  const completedCount = repoProgress.completed_files.length;
  const progressPercent = totalFiles > 0 ? Math.round((completedCount / totalFiles) * 100) : 0;
  
  const currentFileNode = connectedRepo.file_tree[repoProgress.current_file_index] || connectedRepo.file_tree[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-lg bg-background border border-border rounded-2xl shadow-2xl p-6 overflow-hidden">
        
        {/* Top Header */}
        <div className="flex items-center justify-between pb-4 border-b border-border">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary border border-primary/20">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div>
              <h3 className="text-base font-bold text-foreground">
                Resume Repository Study?
              </h3>
              <p className="text-xs text-text-muted">
                State restored from your saved profile
              </p>
            </div>
          </div>

          <button 
            onClick={onClose}
            className="text-text-muted hover:text-foreground p-1 rounded-lg transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Repository Details Card */}
        <div className="my-5 p-4 rounded-xl border border-border bg-card/40 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-primary flex items-center">
              <svg className="w-3.5 h-3.5 mr-1.5" fill="currentColor" viewBox="0 0 24 24">
                <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/>
              </svg>
              {connectedRepo.name}
            </span>
            <span className="text-[11px] font-semibold text-text-muted">
              {completedCount} of {totalFiles} files ({progressPercent}%)
            </span>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-border/60 h-2 rounded-full overflow-hidden">
            <div 
              className="bg-primary h-full rounded-full transition-all duration-500" 
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          {/* Next Chapter Snippet */}
          <div className="pt-2 border-t border-border/40 text-xs">
            <span className="text-text-muted">Next Active Chapter:</span>
            <p className="font-semibold text-foreground mt-0.5 font-mono truncate">
              {currentFileNode ? `${currentFileNode.title} (${currentFileNode.path})` : "Start from Chapter 1"}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-2">
          <button
            onClick={onOpenConnectModal}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-border text-xs font-medium text-text-secondary hover:text-foreground hover:bg-card transition-colors text-center"
          >
            Switch / Connect New Repo
          </button>
          <button
            onClick={onContinue}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-primary text-white text-xs font-semibold shadow-md hover:bg-primary-dark transition-all duration-200 text-center"
          >
            Continue Learning →
          </button>
        </div>

      </div>
    </div>
  );
}
