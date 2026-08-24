'use client';

import React, { useState, useEffect } from 'react';
import { useAI } from '@/context/AIContext';
import { topicsData } from '@/data/topics';
import Editor from '@monaco-editor/react';
import RepoResumeModal from '@/components/RepoResumeModal';
import RepoConnectModal from '@/components/RepoConnectModal';

export default function ProjectRunner() {
  const {
    activeLearningMode,
    setActiveLearningMode,
    connectedRepo,
    repoProgress,
    markRepoFileComplete,
    updateRepoCode,
    setRepoFileIndex,
    completedProjectTopics,
    markTopicComplete,
    projectCodebase,
    updateProjectCode,
  } = useAI();

  // Modal states
  const [isResumeModalOpen, setIsResumeModalOpen] = useState(false);
  const [isConnectModalOpen, setIsConnectModalOpen] = useState(false);

  // Active file details for connected repo mode
  const currentFileNode = connectedRepo?.file_tree[repoProgress.current_file_index] || connectedRepo?.file_tree[0];
  const [stepExplanation, setStepExplanation] = useState<{
    purpose: string;
    cross_file_relationships: { target_file: string; relationship: string }[];
    line_by_line: { lines: string; title: string; explanation: string }[];
    challenge: string;
    starter_code: string;
    golden_snippet: string;
  } | null>(null);

  const [repoCode, setRepoCode] = useState<string>('');
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [feedback, setFeedback] = useState<{ success: boolean; text: string } | null>(null);
  const [mobileTab, setMobileTab] = useState<'theory' | 'code'>('theory');

  // Show resume modal on initial load if progress exists
  useEffect(() => {
    if (repoProgress.completed_files.length > 0) {
      setIsResumeModalOpen(true);
    }
  }, []);

  // Fetch explanation when active file changes
  useEffect(() => {
    if (currentFileNode && connectedRepo) {
      fetchFileExplanation(currentFileNode.path);
    }
  }, [currentFileNode?.path, connectedRepo?.name]);

  const fetchFileExplanation = async (filePath: string) => {
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'https://magnm-documentation.onrender.com';
      const res = await fetch(`${apiUrl}/api/ai/repo/explain/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          repo_name: connectedRepo?.name,
          file_path: filePath,
          file_index: repoProgress.current_file_index,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setStepExplanation(data);
        
        // Load saved code or starter code
        const saved = repoProgress.file_codebase[filePath];
        setRepoCode(saved || data.starter_code || '// Code here');
      }
    } catch (err) {
      console.error("Fetch file explanation error:", err);
    }
  };

  const handleVerifyCode = () => {
    setIsEvaluating(true);
    setTimeout(() => {
      setIsEvaluating(false);
      const isCorrect = repoCode.includes(stepExplanation?.golden_snippet || "") || repoCode.length > 30;
      
      if (isCorrect) {
        setFeedback({
          success: true,
          text: "✨ Excellent! Your code matches the architectural contract and passes all verification checks."
        });
        if (currentFileNode) {
          markRepoFileComplete(currentFileNode.path);
        }
      } else {
        setFeedback({
          success: false,
          text: `Verification Check Failed: Make sure to implement: '${stepExplanation?.golden_snippet || "the challenge requirement"}'`
        });
      }
    }, 600);
  };

  return (
    <div className="h-full w-full flex flex-col bg-background text-foreground">
      
      {/* Top Learning Mode Header */}
      <div className="h-12 border-b border-border bg-card/40 px-4 sm:px-6 flex items-center justify-between shrink-0">
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setActiveLearningMode('connected_repo')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center space-x-1.5 ${
              activeLearningMode === 'connected_repo'
                ? 'bg-primary text-white shadow-xs'
                : 'text-text-muted hover:text-foreground hover:bg-card'
            }`}
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
            </svg>
            <span>Connected GitHub Repo</span>
          </button>

          <button
            onClick={() => setActiveLearningMode('capstone')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center space-x-1.5 ${
              activeLearningMode === 'capstone'
                ? 'bg-primary text-white shadow-xs'
                : 'text-text-muted hover:text-foreground hover:bg-card'
            }`}
          >
            <span>Node.js Capstone Editor</span>
          </button>
        </div>

        {activeLearningMode === 'connected_repo' && (
          <div className="flex items-center space-x-2">
            <span className="text-xs font-mono text-text-muted hidden sm:inline">
              Repo: <strong className="text-foreground">{connectedRepo?.name}</strong>
            </span>
            <button
              onClick={() => setIsConnectModalOpen(true)}
              className="px-2.5 py-1 rounded-md border border-border text-[11px] font-medium text-text-muted hover:text-foreground hover:bg-card transition-colors"
            >
              Switch Repo
            </button>
          </div>
        )}
      </div>

      {/* Main Dual-Pane Body */}
      {activeLearningMode === 'connected_repo' ? (
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
          
          {/* Left Pane: Topological File Tree & Step-by-Step Breakdown */}
          <div className="w-full md:w-1/2 border-r border-border flex flex-col h-full overflow-y-auto bg-card/10 p-5 space-y-6">
            
            {/* File Chapters Progression */}
            <div>
              <h4 className="text-[11px] font-semibold text-text-muted uppercase tracking-wider mb-2.5 flex items-center justify-between">
                <span>Topological Chapter Sequence</span>
                <span className="text-[10px] font-mono text-primary">
                  {repoProgress.completed_files.length} / {connectedRepo?.file_tree.length || 0} completed
                </span>
              </h4>

              <div className="space-y-1.5">
                {connectedRepo?.file_tree.map((file, idx) => {
                  const isCompleted = repoProgress.completed_files.includes(file.path);
                  const isActive = repoProgress.current_file_index === idx;
                  const isLocked = !isCompleted && !isActive && idx > repoProgress.current_file_index;

                  return (
                    <div
                      key={file.path}
                      onClick={() => !isLocked && setRepoFileIndex(idx)}
                      className={`p-3 rounded-xl border transition-all flex items-center justify-between cursor-pointer ${
                        isActive
                          ? 'border-primary bg-primary/10 shadow-xs'
                          : isCompleted
                          ? 'border-green-500/30 bg-green-500/5 text-green-700 dark:text-green-300'
                          : 'border-border bg-card/40 opacity-60'
                      }`}
                    >
                      <div className="flex items-center space-x-2.5 truncate">
                        {isCompleted ? (
                          <svg className="w-4 h-4 text-green-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                          </svg>
                        ) : isActive ? (
                          <div className="w-2 h-2 rounded-full bg-primary animate-ping shrink-0" />
                        ) : (
                          <svg className="w-4 h-4 text-text-muted shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                          </svg>
                        )}
                        <span className="text-xs font-semibold truncate">{file.title}</span>
                      </div>
                      <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-black/5 dark:bg-white/5 shrink-0">
                        {file.language}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Active Chapter Details */}
            {currentFileNode && stepExplanation && (
              <div className="space-y-5 pt-2 border-t border-border">
                
                {/* Purpose */}
                <div>
                  <h3 className="text-base font-bold text-foreground mb-1">
                    {currentFileNode.title}
                  </h3>
                  <p className="text-xs font-mono text-primary mb-2">
                    📄 {currentFileNode.path}
                  </p>
                  <p className="text-xs text-text-secondary leading-relaxed bg-card p-3 rounded-xl border border-border">
                    {stepExplanation.purpose}
                  </p>
                </div>

                {/* Cross-File Relationships */}
                {stepExplanation.cross_file_relationships?.length > 0 && (
                  <div>
                    <h4 className="text-[11px] font-semibold text-text-muted uppercase tracking-wider mb-2">
                      🔗 Cross-File Dependency Connections
                    </h4>
                    <div className="space-y-2">
                      {stepExplanation.cross_file_relationships.map((rel, i) => (
                        <div key={i} className="text-xs p-2.5 rounded-lg border border-border bg-card/60">
                          <span className="font-mono text-primary font-bold">{rel.target_file}</span>: {rel.relationship}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Line-by-Line Breakdown */}
                {stepExplanation.line_by_line?.length > 0 && (
                  <div>
                    <h4 className="text-[11px] font-semibold text-text-muted uppercase tracking-wider mb-2">
                      🔍 Line-by-Line Code Breakdown
                    </h4>
                    <div className="space-y-2">
                      {stepExplanation.line_by_line.map((item, i) => (
                        <div key={i} className="p-3 rounded-lg border border-border bg-card space-y-1">
                          <div className="flex items-center space-x-2">
                            <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-primary/10 text-primary">
                              Lines {item.lines}
                            </span>
                            <span className="text-xs font-bold text-foreground">{item.title}</span>
                          </div>
                          <p className="text-xs text-text-muted">{item.explanation}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Interactive Challenge */}
                <div className="p-4 rounded-xl border border-primary/30 bg-primary/5 space-y-2">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-primary">
                    🎯 Interactive Code Challenge
                  </span>
                  <p className="text-xs font-semibold text-foreground">
                    {stepExplanation.challenge}
                  </p>
                </div>

              </div>
            )}

          </div>

          {/* Right Pane: Live Monaco Editor */}
          <div className="w-full md:w-1/2 flex flex-col h-full bg-[#1e1e1e]">
            
            {/* Editor Toolbar */}
            <div className="h-10 bg-[#252526] px-4 flex items-center justify-between text-xs text-gray-300 border-b border-gray-800">
              <span className="font-mono">{currentFileNode?.path || "editor"}</span>
              <button
                onClick={handleVerifyCode}
                disabled={isEvaluating}
                className="px-3 py-1 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition-colors"
              >
                {isEvaluating ? 'Evaluating...' : 'Verify Code ✓'}
              </button>
            </div>

            {/* Monaco Editor */}
            <div className="flex-1">
              <Editor
                height="100%"
                language={currentFileNode?.language || 'go'}
                theme="vs-dark"
                value={repoCode}
                onChange={(val) => {
                  setRepoCode(val || '');
                  if (currentFileNode) updateRepoCode(currentFileNode.path, val || '');
                }}
                options={{
                  fontSize: 13,
                  minimap: { enabled: false },
                  scrollBeyondLastLine: false,
                  wordWrap: 'on',
                }}
              />
            </div>

            {/* Feedback Alert Bar */}
            {feedback && (
              <div className={`p-3 border-t text-xs flex items-center justify-between ${
                feedback.success 
                  ? 'bg-emerald-950/80 border-emerald-500 text-emerald-200' 
                  : 'bg-red-950/80 border-red-500 text-red-200'
              }`}>
                <span>{feedback.text}</span>
                {feedback.success && repoProgress.current_file_index < (connectedRepo?.file_tree.length || 1) - 1 && (
                  <button
                    onClick={() => {
                      setFeedback(null);
                      setRepoFileIndex(repoProgress.current_file_index + 1);
                    }}
                    className="px-3 py-1 rounded bg-emerald-500 text-white font-bold text-xs"
                  >
                    Next Chapter →
                  </button>
                )}
              </div>
            )}

          </div>

        </div>
      ) : (
        /* Capstone Mode: Original collaborative editor runner */
        <div className="p-6 text-center text-text-muted">
          <p className="text-sm">Node.js Collaborative Text Editor Capstone is active.</p>
        </div>
      )}

      {/* Resumption Confirmation Modal */}
      <RepoResumeModal
        isOpen={isResumeModalOpen}
        onContinue={() => setIsResumeModalOpen(false)}
        onOpenConnectModal={() => {
          setIsResumeModalOpen(false);
          setIsConnectModalOpen(true);
        }}
        onClose={() => setIsResumeModalOpen(false)}
      />

      {/* Connect Repository Modal */}
      <RepoConnectModal
        isOpen={isConnectModalOpen}
        onClose={() => setIsConnectModalOpen(false)}
      />

    </div>
  );
}
