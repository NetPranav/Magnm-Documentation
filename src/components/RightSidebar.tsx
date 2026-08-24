'use client';

import React from 'react';
import Link from "next/link";
import { usePathname } from "next/navigation";
import { topicsData } from "@/data/topics";
import { kubernetesTopicsData } from "@/data/kubernetesTopics";
import { useAI } from '@/context/AIContext';

export default function RightSidebar() {
  const pathname = usePathname();
  const { completedProjectTopics } = useAI();

  const isKubernetes = pathname.startsWith('/kubernetes');
  const isHomepage = pathname === '/';
  const isK8sOverview = pathname === '/kubernetes';
  const isProjectMode = pathname === '/project-mode';

  // Find active topic across both curricula
  const nodeTopic = !isKubernetes ? topicsData.find(t => '/' + t.slug === pathname) : null;
  const k8sSlug = isKubernetes ? pathname.replace('/kubernetes/', '').replace('/kubernetes', '') : '';
  const k8sTopic = isKubernetes ? kubernetesTopicsData.find(t => t.slug === k8sSlug) : null;

  // Calculate accurate reading time for the active topic
  let readingTime = "3 min read";
  let activeDifficulty = "Beginner";
  
  if (k8sTopic) {
    activeDifficulty = k8sTopic.difficulty;
    let charCount = 0;
    if (k8sTopic.title) charCount += k8sTopic.title.length;
    if (k8sTopic.description) charCount += k8sTopic.description.length;
    if (k8sTopic.feynmanAnalogy) charCount += k8sTopic.feynmanAnalogy.text.length + 200;
    if (k8sTopic.crashLab) charCount += k8sTopic.crashLab.symptom.length + k8sTopic.crashLab.rootCause.length + 300;
    if (k8sTopic.paragraphs) charCount += k8sTopic.paragraphs.length * 350;
    if (k8sTopic.basicExample) charCount += k8sTopic.basicExample.length;
    if (k8sTopic.advancedExample) charCount += k8sTopic.advancedExample.length;
    if (k8sTopic.spotTheBug) charCount += k8sTopic.spotTheBug.explanation.length + 250;
    if (k8sTopic.quiz) charCount += k8sTopic.quiz.questions.length * 300;

    const mins = Math.max(2, Math.ceil(charCount / 900));
    readingTime = `${mins} min read`;
  } else if (nodeTopic) {
    activeDifficulty = nodeTopic.difficulty || 'Beginner';
    let charCount = 0;
    if (nodeTopic.title) charCount += nodeTopic.title.length;
    if (nodeTopic.description) charCount += nodeTopic.description.length;
    if (nodeTopic.paragraphs) charCount += nodeTopic.paragraphs.length * 300;
    if (nodeTopic.basicExample) charCount += nodeTopic.basicExample.length;
    if (nodeTopic.advancedExample) charCount += nodeTopic.advancedExample.length;
    if (nodeTopic.extraExamples) charCount += nodeTopic.extraExamples.length * 500;
    
    const mins = Math.max(1, Math.ceil(charCount / 1000));
    readingTime = `${mins} min read`;
  }

  // Dynamic Table of Contents based on context
  const tocLinks: { name: string; href: string }[] = [];

  if (isHomepage) {
    tocLinks.push(
      { name: "Overview", href: "#overview" },
      { name: "Interactive Sandbox", href: "#interactive-example" },
      { name: "The 40-Topic Path", href: "#topics" }
    );
  } else if (isK8sOverview) {
    tocLinks.push(
      { name: "Masterclass Pillars", href: "#pillars" },
      { name: "Curriculum Modules", href: "#curriculum" },
      { name: "GSoC 2027 Strategy", href: "#strategy" }
    );
  } else if (k8sTopic) {
    tocLinks.push({ name: "Overview", href: "#overview" });
    if (k8sTopic.feynmanAnalogy) {
      tocLinks.push({ name: "💡 Feynman Model", href: "#feynman" });
    }
    if (k8sTopic.crashLab) {
      tocLinks.push({ name: "🚨 The Crash Lab", href: "#crash-lab" });
    }
    tocLinks.push({ name: "⚙️ Core Implementation", href: "#implementation" });
    if (k8sTopic.advancedTitle) {
      tocLinks.push({ name: "🔬 Deep Dive", href: "#advanced" });
    }
    if (k8sTopic.spotTheBug) {
      tocLinks.push({ name: "🎯 Spot-The-Bug", href: "#spot-bug" });
    }
    if (k8sTopic.quiz) {
      tocLinks.push({ name: "🧪 Diagnostic Quiz", href: "#quiz" });
    }
  } else if (nodeTopic) {
    tocLinks.push({ name: "Overview", href: "#overview" });
    if (nodeTopic.imageUrl) {
      tocLinks.push({ name: "Architecture Diagram", href: "#architecture" });
    }
    tocLinks.push({ name: "Content", href: "#content" });
    tocLinks.push({ name: "Basic Example", href: "#basic-example" });
    if (nodeTopic.advancedExample) {
      tocLinks.push({ name: "Advanced Example", href: "#advanced-example" });
    }
    if (nodeTopic.extraExamples && nodeTopic.extraExamples.length > 0) {
      tocLinks.push({ name: "More Examples", href: "#more-examples" });
    }
    if (nodeTopic.quiz) {
      tocLinks.push({ name: "Quiz", href: "#quiz" });
    }
  }

  return (
    <div className="w-full flex flex-col h-full pl-6 pr-4 py-8 text-sm">
      {/* Topic Metadata Pills */}
      {(nodeTopic || k8sTopic) && (
        <div className="mb-6 p-3.5 rounded-xl border border-border bg-card/60 backdrop-blur-xs flex items-center justify-between">
          <div className="flex items-center space-x-1.5 text-text-muted text-[12px]">
            <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="font-medium text-foreground">{readingTime}</span>
          </div>

          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
            {activeDifficulty}
          </span>
        </div>
      )}

      {/* Table of Contents / Progress Tracker */}
      <h4 className="text-[11px] font-semibold text-text-muted mb-4 uppercase tracking-[0.15em]">
        {isProjectMode ? "Project Progress" : "On this page"}
      </h4>

      <nav className={`flex flex-col space-y-1 mb-10 ${isProjectMode ? 'overflow-y-auto max-h-[40vh] pr-2 custom-scrollbar' : ''}`}>
        {isProjectMode ? (
          topicsData.map((t, idx) => {
            const isCompleted = completedProjectTopics.includes(t.slug);
            const isNext = !isCompleted && completedProjectTopics.length === idx;
            return (
              <div
                key={t.id}
                className={`flex items-center text-[13px] px-2 py-[6px] rounded-lg ${isCompleted ? 'text-green-600 dark:text-green-400 font-medium' : isNext ? 'text-primary font-bold bg-primary/5' : 'text-text-muted'}`}
              >
                {isCompleted ? (
                  <svg className="w-4 h-4 mr-2 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                ) : isNext ? (
                  <svg className="w-4 h-4 mr-2 shrink-0 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                ) : (
                  <div className="w-4 h-4 mr-2 shrink-0 border border-border rounded-full" />
                )}
                <span className="truncate">{t.id}. {t.shortTitle}</span>
              </div>
            );
          })
        ) : (
          tocLinks.map((link, idx) => (
            <Link
              key={idx}
              href={link.href}
              className="text-[13px] px-3 py-[6px] rounded-lg transition-all duration-200 text-text-muted hover:text-foreground hover:bg-primary/5"
            >
              {link.name}
            </Link>
          ))
        )}
      </nav>
      
      {/* Community Links */}
      <h4 className="text-[11px] font-semibold text-text-muted mb-4 uppercase tracking-[0.15em]">
        Community
      </h4>
      <div className="flex flex-col space-y-2 mb-10">
        <a href="https://discord.gg/rjSyBNCcSP" target="_blank" rel="noopener noreferrer" className="flex items-center text-[13px] text-text-secondary hover:text-foreground transition-colors group">
          <svg className="w-4 h-4 mr-3 opacity-60 group-hover:opacity-100 group-hover:text-[#5865F2] transition-colors" fill="currentColor" viewBox="0 0 24 24">
            <path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.0777.0777 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z"/>
          </svg>
          Join Discord
        </a>
        <a href="https://github.com/NetPranav/Magnm-Documentation" target="_blank" rel="noopener noreferrer" className="flex items-center text-[13px] text-text-secondary hover:text-foreground transition-colors group">
          <svg className="w-4 h-4 mr-3 opacity-60 group-hover:opacity-100 transition-opacity" fill="currentColor" viewBox="0 0 24 24">
            <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/>
          </svg>
          Star on GitHub
        </a>
      </div>
      
      {/* Constant Learn By Project Button (Restored Original Design) */}
      {!isProjectMode && (
        <div className="mt-auto pt-8 border-t border-border mb-4">
          <Link 
            href="/project-mode" 
            className="group relative flex items-center justify-center w-full px-4 py-2.5 rounded-xl font-medium overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_0_15px_rgba(var(--primary-rgb),0.5)]"
          >
            {/* Background gradient */}
            <div className="absolute inset-0 bg-gradient-to-r from-primary to-primary-light opacity-90 transition-opacity duration-300 group-hover:opacity-100" />
            
            {/* Content */}
            <div className="relative z-10 flex items-center text-white">
              <svg className="w-4 h-4 mr-2 transition-transform duration-300 group-hover:scale-110" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
              </svg>
              <span className="tracking-wide">Learn By Project</span>
            </div>
          </Link>
        </div>
      )}

      {/* Edit this page */}
      <div className={`${isProjectMode ? 'mt-auto pt-8' : 'pt-4'} border-t border-border`}>
        <Link href="https://github.com/NetPranav/Magnm-Documentation" target="_blank" rel="noopener noreferrer" className="flex items-center text-[12px] text-text-muted hover:text-foreground transition-colors group">
          <svg className="w-3.5 h-3.5 mr-2 opacity-60 group-hover:opacity-100 transition-opacity" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
          Edit this page on GitHub
        </Link>
      </div>
    </div>
  );
}
