'use client';

import React, { createContext, useContext, useState, useEffect, useRef, ReactNode } from 'react';
import { useSession } from 'next-auth/react';

export interface AIInjection {
  summary?: string;
  tldr?: string;
  inlineExplanations?: {
    paragraphIndex: number;
    text: string;
  }[];
  replacements?: {
    target: string;
    text: string;
    explanation?: string;
  }[];
  newSections?: {
    title: string;
    content: string;
  }[];
}

export interface RepoFileNode {
  path: string;
  title: string;
  description: string;
  dependencies: string[];
  difficulty: string;
  language: string;
}

export interface ConnectedRepoData {
  id?: number;
  name: string;
  url: string;
  description: string;
  file_tree: RepoFileNode[];
}

export interface RepoProgressData {
  current_file_index: number;
  completed_files: string[];
  file_codebase: Record<string, string>;
  file_checkpoints: Record<string, any>;
}

interface AIContextType {
  isSearchOpen: boolean;
  setSearchOpen: (isOpen: boolean) => void;
  injections: Record<string, AIInjection[]>;
  addInjection: (topicSlug: string, injection: AIInjection) => void;
  undoInjection: (topicSlug: string) => void;
  clearInjections: (topicSlug: string) => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
  
  // Capstone Project Mode State
  completedProjectTopics: string[];
  markTopicComplete: (topicSlug: string) => void;
  projectCodebase: Record<string, string>;
  updateProjectCode: (filename: string, code: string) => void;

  // Connected GitHub Repository Learning State
  activeLearningMode: 'capstone' | 'connected_repo';
  setActiveLearningMode: (mode: 'capstone' | 'connected_repo') => void;
  connectedRepo: ConnectedRepoData | null;
  repoProgress: RepoProgressData;
  connectRepository: (repoInput: string) => Promise<void>;
  markRepoFileComplete: (filePath: string) => void;
  updateRepoCode: (filePath: string, code: string) => void;
  setRepoFileIndex: (index: number) => void;
}

const DEFAULT_REPO_PRESET: ConnectedRepoData = {
  name: "kubernetes/custom-controller",
  url: "https://github.com/kubernetes/sample-controller",
  description: "A lightweight 3-file Kubernetes controller managing Custom Resource Definitions (CRDs) with Informers, WorkQueues, and Reconciliation loops.",
  file_tree: [
    {
      path: "pkg/apis/samplecontroller/v1alpha1/types.go",
      title: "Chapter 1: Custom Resource API & Spec Types",
      description: "Defines the Foo Custom Resource schema, Spec desired state, and Status conditions.",
      dependencies: [],
      difficulty: "Beginner",
      language: "go"
    },
    {
      path: "pkg/controller/controller.go",
      title: "Chapter 2: The Reconciliation Control Loop",
      description: "Implements the level-triggered Observe-Compare-Reconcile loop, Informer cache reads, and WorkQueue retries.",
      dependencies: ["pkg/apis/samplecontroller/v1alpha1/types.go"],
      difficulty: "Intermediate",
      language: "go"
    },
    {
      path: "cmd/controller/main.go",
      title: "Chapter 3: Master Bootstrap & Signal Handling",
      description: "Initializes kubeconfig, starts Informer factories, handles OS SIGTERM signals, and launches worker threads.",
      dependencies: ["pkg/controller/controller.go"],
      difficulty: "Advanced",
      language: "go"
    }
  ]
};

const DEFAULT_REPO_PROGRESS: RepoProgressData = {
  current_file_index: 0,
  completed_files: [],
  file_codebase: {},
  file_checkpoints: {}
};

const AIContext = createContext<AIContextType | undefined>(undefined);

export function AIProvider({ children }: { children: ReactNode }) {
  const { data: session } = useSession();
  const [isSearchOpen, setSearchOpen] = useState(false);
  const [injections, setInjections] = useState<Record<string, AIInjection[]>>({});
  const [isLoading, setIsLoading] = useState(false);
  
  // Capstone Project Mode
  const [completedProjectTopics, setCompletedProjectTopics] = useState<string[]>([]);
  const [projectCodebase, setProjectCodebase] = useState<Record<string, string>>({});
  
  // Connected Repository Mode
  const [activeLearningMode, setActiveLearningMode] = useState<'capstone' | 'connected_repo'>('connected_repo');
  const [connectedRepo, setConnectedRepo] = useState<ConnectedRepoData | null>(DEFAULT_REPO_PRESET);
  const [repoProgress, setRepoProgress] = useState<RepoProgressData>(DEFAULT_REPO_PROGRESS);

  const topicsRef = useRef<string[]>([]);
  const codebaseRef = useRef<Record<string, string>>({});

  // Initialize state from LocalStorage & Backend
  useEffect(() => {
    // 1. LocalStorage Fallback for instant offline hydration
    try {
      const storedRepo = localStorage.getItem('magnm_connected_repo');
      if (storedRepo) setConnectedRepo(JSON.parse(storedRepo));
      
      const storedProgress = localStorage.getItem('magnm_repo_progress');
      if (storedProgress) setRepoProgress(JSON.parse(storedProgress));

      const storedMode = localStorage.getItem('magnm_learning_mode');
      if (storedMode === 'capstone' || storedMode === 'connected_repo') {
        setActiveLearningMode(storedMode);
      }
    } catch (e) {
      console.warn("LocalStorage hydration notice:", e);
    }

    // 2. Fetch from Django Backend if available
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'https://magnm-documentation.onrender.com';
    const email = session?.user?.email || 'guest@magnm.local';
    
    fetch(`${apiUrl}/api/ai/repo/progress/?email=${email}`)
      .then(res => res.json())
      .then(data => {
        if (data.has_connected_repo && data.repo) {
          setConnectedRepo(data.repo);
          setRepoProgress(data.progress);
        }
      })
      .catch(() => {
        // Fallback to local default preset
      });
  }, [session]);

  const connectRepository = async (repoInput: string) => {
    setIsLoading(true);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'https://magnm-documentation.onrender.com';
      const email = session?.user?.email || 'guest@magnm.local';
      
      const res = await fetch(`${apiUrl}/api/ai/repo/connect/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, repo: repoInput })
      });
      
      if (res.ok) {
        const data = await res.json();
        setConnectedRepo(data.repo);
        setRepoProgress(data.progress);
        setActiveLearningMode('connected_repo');
        localStorage.setItem('magnm_connected_repo', JSON.stringify(data.repo));
        localStorage.setItem('magnm_repo_progress', JSON.stringify(data.progress));
        localStorage.setItem('magnm_learning_mode', 'connected_repo');
      }
    } catch (err) {
      console.error("Connect repo error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const markRepoFileComplete = (filePath: string) => {
    setRepoProgress((prev) => {
      const completed = prev.completed_files.includes(filePath)
        ? prev.completed_files
        : [...prev.completed_files, filePath];
      
      const nextIndex = Math.min(
        prev.current_file_index + 1,
        (connectedRepo?.file_tree.length || 1) - 1
      );
      
      const updated = {
        ...prev,
        completed_files: completed,
        current_file_index: nextIndex
      };
      
      localStorage.setItem('magnm_repo_progress', JSON.stringify(updated));
      
      // Sync to backend
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'https://magnm-documentation.onrender.com';
      const email = session?.user?.email || 'guest@magnm.local';
      fetch(`${apiUrl}/api/ai/repo/save/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          repo_id: connectedRepo?.id,
          current_file_index: updated.current_file_index,
          completed_files: updated.completed_files,
          file_codebase: updated.file_codebase,
          file_checkpoints: updated.file_checkpoints
        })
      }).catch(console.error);

      return updated;
    });
  };

  const updateRepoCode = (filePath: string, codeContent: string) => {
    setRepoProgress((prev) => {
      const updated = {
        ...prev,
        file_codebase: {
          ...prev.file_codebase,
          [filePath]: codeContent
        }
      };
      localStorage.setItem('magnm_repo_progress', JSON.stringify(updated));
      return updated;
    });
  };

  const setRepoFileIndex = (index: number) => {
    setRepoProgress((prev) => {
      const updated = { ...prev, current_file_index: index };
      localStorage.setItem('magnm_repo_progress', JSON.stringify(updated));
      return updated;
    });
  };

  // Capstone Progress
  const markTopicComplete = (topicSlug: string) => {
    setCompletedProjectTopics(prev => {
      if (prev.includes(topicSlug)) return prev;
      return [...prev, topicSlug];
    });
  };

  const updateProjectCode = (filename: string, code: string) => {
    setProjectCodebase(prev => ({ ...prev, [filename]: code }));
  };

  const addInjection = (topicSlug: string, injection: AIInjection) => {
    setInjections((prev) => {
      const currentHistory = prev[topicSlug] || [];
      return {
        ...prev,
        [topicSlug]: [...currentHistory, injection]
      };
    });
  };

  const undoInjection = (topicSlug: string) => {
    setInjections((prev) => {
      const currentHistory = prev[topicSlug] || [];
      if (currentHistory.length === 0) return prev;
      return {
        ...prev,
        [topicSlug]: currentHistory.slice(0, -1)
      };
    });
  };

  const clearInjections = (topicSlug: string) => {
    setInjections((prev) => ({ ...prev, [topicSlug]: [] }));
  };

  return (
    <AIContext.Provider value={{ 
      isSearchOpen, setSearchOpen, injections, addInjection, undoInjection, clearInjections, isLoading, setIsLoading,
      completedProjectTopics, markTopicComplete, projectCodebase, updateProjectCode,
      activeLearningMode, setActiveLearningMode, connectedRepo, repoProgress,
      connectRepository, markRepoFileComplete, updateRepoCode, setRepoFileIndex
    }}>
      {children}
    </AIContext.Provider>
  );
}

export function useAI() {
  const context = useContext(AIContext);
  if (context === undefined) {
    throw new Error('useAI must be used within an AIProvider');
  }
  return context;
}
