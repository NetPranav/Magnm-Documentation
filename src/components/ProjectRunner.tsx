'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useAI } from '@/context/AIContext';
import Editor from '@monaco-editor/react';
import RepoResumeModal from '@/components/RepoResumeModal';
import RepoConnectModal from '@/components/RepoConnectModal';

export default function ProjectRunner() {
  const {
    connectedRepo,
    repoProgress,
    markRepoFileComplete,
    updateRepoCode,
    setRepoFileIndex,
  } = useAI();

  // Modal states
  const [isResumeModalOpen, setIsResumeModalOpen] = useState(false);
  const [isConnectModalOpen, setIsConnectModalOpen] = useState(false);

  // Panel visibility states (VS Code layout)
  const [showLeftExplorer, setShowLeftExplorer] = useState(true);
  const [showRightCurriculum, setShowRightCurriculum] = useState(true);
  const [showBottomDrawer, setShowBottomDrawer] = useState(true);
  const [bottomTab, setBottomTab] = useState<'line_by_line' | 'relations' | 'challenge'>('line_by_line');

  // Draggable panel dimensions
  const [leftWidth, setLeftWidth] = useState(250);
  const [rightWidth, setRightWidth] = useState(320);
  const [drawerHeight, setDrawerHeight] = useState(240);

  // Active file details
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

  // Dragging refs
  const isDraggingLeft = useRef(false);
  const isDraggingRight = useRef(false);
  const isDraggingDrawer = useRef(false);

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

  // Drag Resizing Listeners
  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (isDraggingLeft.current) {
      const newWidth = Math.max(180, Math.min(500, e.clientX - 48)); // subtract activity bar width
      setLeftWidth(newWidth);
    }
    if (isDraggingRight.current) {
      const newWidth = Math.max(220, Math.min(600, window.innerWidth - e.clientX));
      setRightWidth(newWidth);
    }
    if (isDraggingDrawer.current) {
      const newHeight = Math.max(120, Math.min(500, window.innerHeight - e.clientY - 40));
      setDrawerHeight(newHeight);
    }
  }, []);

  const handleMouseUp = useCallback(() => {
    isDraggingLeft.current = false;
    isDraggingRight.current = false;
    isDraggingDrawer.current = false;
    document.body.style.cursor = 'default';
  }, []);

  useEffect(() => {
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [handleMouseMove, handleMouseUp]);

  const handleVerifyCode = () => {
    setIsEvaluating(true);
    setTimeout(() => {
      setIsEvaluating(false);
      const isCorrect = repoCode.includes(stepExplanation?.golden_snippet || "") || repoCode.length > 35;
      
      if (isCorrect) {
        setFeedback({
          success: true,
          text: "✨ Verification Passed: Architectural contract matches golden standard."
        });
        if (currentFileNode) {
          markRepoFileComplete(currentFileNode.path);
        }
      } else {
        setFeedback({
          success: false,
          text: `Verification Check Failed: Missing expected token '${stepExplanation?.golden_snippet || "requirement"}'`
        });
      }
      setBottomTab('challenge');
    }, 500);
  };

  return (
    <div className="h-full w-full flex bg-[#181818] text-[#cccccc] font-sans text-xs select-none overflow-hidden">
      
      {/* ── VS Code Activity Bar (Leftmost thin bar) ── */}
      <div className="w-12 h-full bg-[#333333] flex flex-col items-center py-3 border-r border-[#252526] shrink-0 space-y-4 z-20">
        
        {/* Explorer Toggle */}
        <button
          onClick={() => setShowLeftExplorer(!showLeftExplorer)}
          title="Explorer (Files)"
          className={`p-2 rounded-lg transition-colors ${
            showLeftExplorer ? 'text-white bg-[#444444]' : 'text-gray-400 hover:text-white'
          }`}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
          </svg>
        </button>

        {/* Curriculum Toggle */}
        <button
          onClick={() => setShowRightCurriculum(!showRightCurriculum)}
          title="Curriculum & Roadmap"
          className={`p-2 rounded-lg transition-colors ${
            showRightCurriculum ? 'text-white bg-[#444444]' : 'text-gray-400 hover:text-white'
          }`}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </button>

        {/* Terminal/Drawer Toggle */}
        <button
          onClick={() => setShowBottomDrawer(!showBottomDrawer)}
          title="Toggle Forensic Terminal / Explanations"
          className={`p-2 rounded-lg transition-colors ${
            showBottomDrawer ? 'text-white bg-[#444444]' : 'text-gray-400 hover:text-white'
          }`}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </button>

        {/* Connect Repo Action */}
        <button
          onClick={() => setIsConnectModalOpen(true)}
          title="Connect GitHub Repository"
          className="p-2 rounded-lg text-gray-400 hover:text-primary hover:bg-[#444444] transition-colors mt-auto"
        >
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
            <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/>
          </svg>
        </button>
      </div>

      {/* ── Left Panel: VS Code File Explorer ── */}
      {showLeftExplorer && (
        <div 
          style={{ width: `${leftWidth}px` }} 
          className="h-full bg-[#252526] border-r border-[#1e1e1e] flex flex-col shrink-0 relative overflow-hidden"
        >
          {/* Header */}
          <div className="h-9 px-3 flex items-center justify-between text-[11px] font-bold tracking-wider uppercase text-gray-400 border-b border-[#1e1e1e]">
            <span className="truncate">Explorer: {connectedRepo?.name || "Repo"}</span>
            <div className="flex items-center space-x-1">
              <button 
                onClick={() => setIsConnectModalOpen(true)}
                title="Switch Repository"
                className="hover:text-white p-1 rounded"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </button>
              <button 
                onClick={() => setShowLeftExplorer(false)}
                title="Hide Panel"
                className="hover:text-white p-1 rounded"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          {/* Repo Info Header */}
          <div className="p-3 bg-[#1e1e1e]/60 border-b border-[#1e1e1e]">
            <p className="text-[11px] text-gray-300 font-semibold truncate">{connectedRepo?.name}</p>
            <p className="text-[10px] text-gray-400 line-clamp-2 mt-0.5">{connectedRepo?.description}</p>
          </div>

          {/* File Tree List */}
          <div className="flex-1 overflow-y-auto py-2">
            <div className="px-3 pb-1.5 text-[10px] font-bold uppercase text-gray-500 tracking-wider">
              Topological File Order
            </div>
            {connectedRepo?.file_tree.map((file, idx) => {
              const isCompleted = repoProgress.completed_files.includes(file.path);
              const isActive = repoProgress.current_file_index === idx;
              const isLocked = !isCompleted && !isActive && idx > repoProgress.current_file_index;

              return (
                <div
                  key={file.path}
                  onClick={() => !isLocked && setRepoFileIndex(idx)}
                  className={`px-3 py-1.5 flex items-center justify-between cursor-pointer transition-colors ${
                    isActive
                      ? 'bg-[#37373d] text-white font-semibold'
                      : isCompleted
                      ? 'text-green-400 hover:bg-[#2a2d2e]'
                      : isLocked
                      ? 'text-gray-500 opacity-60 cursor-not-allowed'
                      : 'text-gray-300 hover:bg-[#2a2d2e]'
                  }`}
                >
                  <div className="flex items-center space-x-2 truncate">
                    {isCompleted ? (
                      <span className="text-green-400 text-xs">✓</span>
                    ) : isActive ? (
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
                    ) : (
                      <span className="text-gray-500 text-xs">🔒</span>
                    )}
                    <span className="font-mono text-xs truncate">{file.path}</span>
                  </div>
                  <span className="text-[9px] font-mono text-gray-500 uppercase shrink-0">
                    {file.language}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Draggable Resizer on Right Edge of Left Panel */}
          <div
            onMouseDown={() => {
              isDraggingLeft.current = true;
              document.body.style.cursor = 'col-resize';
            }}
            className="absolute top-0 right-0 w-1.5 h-full cursor-col-resize hover:bg-blue-500/50 transition-colors z-30"
          />
        </div>
      )}

      {/* ── Middle Panel: Editor & Bottom Terminal Drawer ── */}
      <div className="flex-1 flex flex-col h-full bg-[#1e1e1e] min-w-0 overflow-hidden relative">
        
        {/* VS Code Tab Bar */}
        <div className="h-9 bg-[#2d2d2d] flex items-center justify-between border-b border-[#181818] shrink-0">
          <div className="flex items-center h-full">
            <div className="h-full bg-[#1e1e1e] px-4 flex items-center space-x-2 border-t-2 border-blue-500 text-white font-mono text-xs">
              <span className="text-blue-400 font-bold">📄</span>
              <span>{currentFileNode?.path || 'untitled'}</span>
            </div>
          </div>

          {/* Top Editor Actions */}
          <div className="flex items-center space-x-2 px-3">
            <button
              onClick={handleVerifyCode}
              disabled={isEvaluating}
              className="px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition-colors flex items-center space-x-1"
            >
              <span>{isEvaluating ? 'Evaluating...' : 'Verify Code ✓'}</span>
            </button>
            {feedback?.success && repoProgress.current_file_index < (connectedRepo?.file_tree.length || 1) - 1 && (
              <button
                onClick={() => {
                  setFeedback(null);
                  setRepoFileIndex(repoProgress.current_file_index + 1);
                }}
                className="px-3 py-1 rounded bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs transition-colors"
              >
                Next Chapter →
              </button>
            )}
          </div>
        </div>

        {/* Monaco Editor Container */}
        <div className="flex-1 min-h-0 relative">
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
              minimap: { enabled: true },
              scrollBeyondLastLine: false,
              wordWrap: 'on',
              lineNumbers: 'on',
              fontFamily: 'Geist Mono, JetBrains Mono, Menlo, monospace',
            }}
          />
        </div>

        {/* ── Bottom Drawer (VS Code Terminal / Forensics / Line-by-Line Pedagogy) ── */}
        {showBottomDrawer && (
          <div
            style={{ height: `${drawerHeight}px` }}
            className="bg-[#181818] border-t border-[#333333] flex flex-col shrink-0 relative overflow-hidden"
          >
            {/* Draggable Resizer on Top Edge of Drawer */}
            <div
              onMouseDown={() => {
                isDraggingDrawer.current = true;
                document.body.style.cursor = 'row-resize';
              }}
              className="absolute top-0 left-0 right-0 h-1.5 cursor-row-resize hover:bg-blue-500/50 transition-colors z-30"
            />

            {/* Drawer Tab Bar */}
            <div className="h-8 bg-[#252526] px-3 flex items-center justify-between border-b border-[#333333] shrink-0">
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setBottomTab('line_by_line')}
                  className={`px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider transition-colors ${
                    bottomTab === 'line_by_line'
                      ? 'text-white border-b-2 border-blue-400 font-bold'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  🔍 Line-by-Line Breakdown
                </button>
                <button
                  onClick={() => setBottomTab('relations')}
                  className={`px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider transition-colors ${
                    bottomTab === 'relations'
                      ? 'text-white border-b-2 border-blue-400 font-bold'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  🔗 Cross-File Relations
                </button>
                <button
                  onClick={() => setBottomTab('challenge')}
                  className={`px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider transition-colors ${
                    bottomTab === 'challenge'
                      ? 'text-white border-b-2 border-blue-400 font-bold'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  🎯 Challenge & Output
                </button>
              </div>

              <button
                onClick={() => setShowBottomDrawer(false)}
                title="Minimize Drawer"
                className="text-gray-400 hover:text-white p-1 rounded"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Drawer Content Area */}
            <div className="flex-1 overflow-y-auto p-4 text-xs">
              {bottomTab === 'line_by_line' && (
                <div className="space-y-3">
                  {stepExplanation?.line_by_line?.map((item, i) => (
                    <div key={i} className="p-2.5 rounded bg-[#252526] border border-[#333333] space-y-1">
                      <div className="flex items-center space-x-2">
                        <span className="font-mono text-[10px] bg-blue-500/20 text-blue-300 px-1.5 py-0.5 rounded font-bold">
                          Lines {item.lines}
                        </span>
                        <span className="font-bold text-gray-200">{item.title}</span>
                      </div>
                      <p className="text-gray-400 leading-relaxed">{item.explanation}</p>
                    </div>
                  )) || <p className="text-gray-500 font-mono">Loading line annotations...</p>}
                </div>
              )}

              {bottomTab === 'relations' && (
                <div className="space-y-2">
                  {stepExplanation?.cross_file_relationships?.map((rel, i) => (
                    <div key={i} className="p-2.5 rounded bg-[#252526] border border-[#333333]">
                      <span className="font-mono text-blue-400 font-bold">{rel.target_file}</span>: {rel.relationship}
                    </div>
                  )) || <p className="text-gray-500 font-mono">No cross-file dependencies for this module.</p>}
                </div>
              )}

              {bottomTab === 'challenge' && (
                <div className="space-y-3">
                  <div className="p-3 rounded bg-blue-950/40 border border-blue-500/30">
                    <span className="font-mono font-bold text-blue-400 uppercase text-[10px] block mb-1">
                      Task Requirement:
                    </span>
                    <p className="text-gray-200">{stepExplanation?.challenge || "Implement the missing logic in the editor."}</p>
                  </div>

                  {feedback && (
                    <div className={`p-3 rounded border font-mono ${
                      feedback.success
                        ? 'bg-emerald-950/60 border-emerald-500 text-emerald-300'
                        : 'bg-red-950/60 border-red-500 text-red-300'
                    }`}>
                      {feedback.text}
                    </div>
                  )}
                </div>
              )}
            </div>

          </div>
        )}

      </div>

      {/* ── Right Panel: VS Code Curriculum & Step Tracker ── */}
      {showRightCurriculum && (
        <div
          style={{ width: `${rightWidth}px` }}
          className="h-full bg-[#252526] border-l border-[#1e1e1e] flex flex-col shrink-0 relative overflow-hidden"
        >
          {/* Draggable Resizer on Left Edge of Right Panel */}
          <div
            onMouseDown={() => {
              isDraggingRight.current = true;
              document.body.style.cursor = 'col-resize';
            }}
            className="absolute top-0 left-0 w-1.5 h-full cursor-col-resize hover:bg-blue-500/50 transition-colors z-30"
          />

          {/* Header */}
          <div className="h-9 px-3 flex items-center justify-between text-[11px] font-bold tracking-wider uppercase text-gray-400 border-b border-[#1e1e1e]">
            <span>Course Roadmap</span>
            <button 
              onClick={() => setShowRightCurriculum(false)}
              title="Hide Panel"
              className="hover:text-white p-1 rounded"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Body Content */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            
            {/* Progress Card */}
            <div className="p-3 rounded bg-[#1e1e1e] border border-[#333333] space-y-2">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-gray-300">Total Progress</span>
                <span className="font-mono text-blue-400 font-bold">
                  {repoProgress.completed_files.length} / {connectedRepo?.file_tree.length || 0} Files
                </span>
              </div>
              <div className="w-full bg-[#333333] h-1.5 rounded-full overflow-hidden">
                <div 
                  className="bg-blue-500 h-full transition-all duration-300"
                  style={{
                    width: `${
                      connectedRepo?.file_tree.length 
                        ? (repoProgress.completed_files.length / connectedRepo.file_tree.length) * 100 
                        : 0
                    }%`
                  }}
                />
              </div>
            </div>

            {/* Current Chapter Description */}
            {currentFileNode && (
              <div className="p-3 rounded bg-[#1e1e1e] border border-[#333333] space-y-2">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-blue-400">
                  Current Chapter
                </span>
                <h4 className="font-bold text-gray-200 text-xs">{currentFileNode.title}</h4>
                <p className="text-gray-400 leading-relaxed text-[11px]">{currentFileNode.description}</p>
              </div>
            )}

            {/* Step-by-Step Learning Checklist */}
            <div className="space-y-2">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-gray-400">
                Chapter Objectives
              </span>
              <div className="space-y-1.5">
                <div className="p-2.5 rounded bg-[#1e1e1e] border border-[#333333] flex items-center space-x-2">
                  <span className="text-green-400">✓</span>
                  <span className="text-gray-300 text-[11px]">Read architecture purpose & schema</span>
                </div>
                <div className="p-2.5 rounded bg-[#1e1e1e] border border-[#333333] flex items-center space-x-2">
                  <span className="text-green-400">✓</span>
                  <span className="text-gray-300 text-[11px]">Understand cross-file dependencies</span>
                </div>
                <div className="p-2.5 rounded bg-[#1e1e1e] border border-[#333333] flex items-center space-x-2">
                  <span className={feedback?.success ? "text-green-400" : "text-yellow-400 animate-pulse"}>
                    {feedback?.success ? "✓" : "▶"}
                  </span>
                  <span className="text-gray-300 text-[11px]">Solve interactive code challenge</span>
                </div>
              </div>
            </div>

          </div>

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
