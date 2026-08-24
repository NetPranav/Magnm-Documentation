'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { kubernetesTopicsData, KubernetesTopicData } from '@/data/kubernetesTopics';
import SyntaxHoverCode from '@/components/SyntaxHoverCode';
import Quiz from '@/components/Quiz';

interface KubernetesTopicTemplateProps {
  slug: string;
}

export default function KubernetesTopicTemplate({ slug }: KubernetesTopicTemplateProps) {
  const [showBugExplanation, setShowBugExplanation] = useState(false);
  const [busMode, setBusMode] = useState(false);

  // Find the topic by slug
  const topicIndex = kubernetesTopicsData.findIndex((t) => t.slug === slug);
  const topic: KubernetesTopicData | undefined = kubernetesTopicsData[topicIndex];
  const prevTopic = topicIndex > 0 ? kubernetesTopicsData[topicIndex - 1] : null;
  const nextTopic = topicIndex < kubernetesTopicsData.length - 1 ? kubernetesTopicsData[topicIndex + 1] : null;

  // Sync document title dynamically
  useEffect(() => {
    if (topic) {
      document.title = `Kubernetes - ${topic.title}`;
    }
  }, [topic]);

  if (!topic) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-6">
        <div className="w-16 h-16 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-500 mb-4 text-2xl font-bold font-mono">
          404
        </div>
        <h2 className="text-2xl font-serif font-bold text-foreground mb-2">Topic Coming Soon</h2>
        <p className="text-text-secondary max-w-md mb-6">
          This topic ({slug}) is being actively integrated into the Kubernetes & Kubeflow curriculum.
        </p>
        <Link
          href="/kubernetes"
          className="px-5 py-2.5 rounded-xl bg-primary text-white font-medium hover:bg-primary-dark transition-colors shadow-sm"
        >
          View Full Curriculum Roadmap
        </Link>
      </div>
    );
  }

  // Ensure code strings are clean
  const basicExample = topic.basicExample || `# Kubernetes Manifest Definition:
apiVersion: v1
kind: Pod
metadata:
  name: example-pod
spec:
  containers:
  - name: worker
    image: alpine:latest`;

  const advancedExample = topic.advancedExample || `# Production Diagnostic Command:
kubectl get pods -A --sort-by='.metadata.creationTimestamp'`;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-8 py-10">
      {/* Header & Meta Badges */}
      <section id="overview" className="border-b border-border pb-8">
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <Link
            href="/kubernetes"
            className="text-[12px] font-mono font-medium text-primary hover:underline"
          >
            Kubernetes & Kubeflow Masterclass
          </Link>
          <span className="text-text-muted text-xs">/</span>
          <span className="text-[12px] font-mono text-text-muted">{topic.section}</span>
        </div>

        <div className="flex flex-wrap items-center gap-3 mb-4">
          <span className="px-2.5 py-1 rounded-md text-[11px] font-mono font-bold bg-primary/10 text-primary-dark border border-primary/20">
            Topic {topic.id}
          </span>
          <span className={`px-2.5 py-1 rounded-md text-[11px] font-semibold ${
            topic.difficulty === 'Beginner' 
              ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20' 
              : topic.difficulty === 'Intermediate'
              ? 'bg-blue-500/10 text-blue-700 dark:text-blue-300 border border-blue-500/20'
              : 'bg-purple-500/10 text-purple-700 dark:text-purple-300 border border-purple-500/20'
          }`}>
            {topic.difficulty} Level
          </span>

          {/* Bus Commute Quick Drill Mode Toggle */}
          <button
            onClick={() => setBusMode(!busMode)}
            className={`ml-auto px-3 py-1 rounded-full text-[11px] font-medium border transition-all duration-200 flex items-center space-x-1.5 ${
              busMode 
                ? 'bg-amber-500/15 border-amber-500/30 text-amber-900 dark:text-amber-300 font-semibold shadow-xs' 
                : 'bg-card border-border text-text-muted hover:text-foreground'
            }`}
          >
            <span>🚌</span>
            <span>{busMode ? 'Bus Mode Active (TL;DR)' : 'Bus Commute Mode'}</span>
          </button>
        </div>

        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-foreground tracking-tight leading-snug mb-4">
          {topic.title}
        </h1>

        {/* Bus Mode Flash Card */}
        {busMode ? (
          <div className="p-5 rounded-2xl bg-amber-500/10 border border-amber-500/30 not-prose mb-6 animate-fade-in">
            <div className="flex items-center space-x-2 text-amber-800 dark:text-amber-300 font-bold text-[12px] uppercase tracking-wider mb-2">
              <span>⚡</span>
              <span>30-Second Bus Commute Summary (Core Takeaway)</span>
            </div>
            <p className="text-[15px] text-foreground font-medium leading-relaxed mb-3">
              {topic.description}
            </p>
            {topic.feynmanAnalogy && (
              <div className="p-3 rounded-lg bg-amber-500/10 text-[13px] text-amber-900 dark:text-amber-200">
                <strong>Mental Model:</strong> {topic.feynmanAnalogy.title} — {topic.feynmanAnalogy.text}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-[16px] text-text-secondary leading-relaxed font-light">
              {topic.description}
            </p>
            {topic.feynmanAnalogy && (
              <p className="text-[14px] text-text-secondary italic border-t border-primary/10 pt-2">
                <strong>Mental Anchor:</strong> {topic.feynmanAnalogy.title} — {topic.feynmanAnalogy.text}
              </p>
            )}
          </div>
        )}
      </section>

      {/* Main Content Stream */}
      <section className="mt-8 space-y-10 prose prose-neutral max-w-none text-text-secondary leading-[1.8] text-[15px]">
        {/* Feynman Analogy Card */}
        {topic.feynmanAnalogy && (
          <div id="feynman" className="p-6 rounded-2xl bg-gradient-to-br from-amber-500/5 via-primary/5 to-transparent border border-amber-500/20 not-prose">
            <div className="flex items-center space-x-2 text-amber-800 dark:text-amber-300 font-bold text-[12px] uppercase tracking-wider mb-2">
              <span>💡</span>
              <span>Feynman Mental Model (Memorize This)</span>
            </div>
            <h3 className="text-xl font-serif font-semibold text-foreground mb-2">
              {topic.feynmanAnalogy.title}
            </h3>
            <p className="text-[15px] text-text-secondary leading-relaxed italic">
              "{topic.feynmanAnalogy.text}"
            </p>
          </div>
        )}

        {/* The Crash Lab */}
        {topic.crashLab && (
          <div id="crash-lab" className="p-6 rounded-2xl bg-rose-500/5 border border-rose-500/20 not-prose">
            <div className="flex items-center space-x-2 text-rose-800 dark:text-rose-300 font-bold text-[12px] uppercase tracking-wider mb-2">
              <span>🚨</span>
              <span>The Crash Lab: Senior Engineer Forensics</span>
            </div>
            <h3 className="text-lg font-bold text-foreground mb-3">
              {topic.crashLab.title}
            </h3>
            <div className="space-y-2 text-[14px]">
              <div>
                <strong className="text-foreground">Symptom:</strong>{" "}
                <span className="text-text-secondary">{topic.crashLab.symptom}</span>
              </div>
              <div>
                <strong className="text-foreground">Root Cause:</strong>{" "}
                <span className="text-text-secondary">{topic.crashLab.rootCause}</span>
              </div>
              <div className="pt-2">
                <span className="text-[12px] font-mono font-semibold uppercase text-text-muted block mb-1">
                  Diagnostic Command:
                </span>
                <code className="px-3 py-1.5 rounded-lg bg-black/5 dark:bg-white/5 border border-border font-mono text-[13px] text-primary-dark block overflow-x-auto">
                  {topic.crashLab.diagnosticCommand}
                </code>
              </div>
            </div>
          </div>
        )}

        {/* Detailed Paragraphs */}
        {topic.paragraphs && (
          <div id="implementation" className="space-y-4">
            <h3 className="text-xl font-serif font-bold text-foreground mb-3 not-prose">
              Core Technical Architecture
            </h3>
            {topic.paragraphs.map((p, i) => (
              <React.Fragment key={i}>{p}</React.Fragment>
            ))}
          </div>
        )}

        {/* Basic / Foundational Code Example */}
        <div>
          <div className="not-prose my-4">
            <SyntaxHoverCode code={basicExample} />
          </div>
        </div>

        {/* Advanced / Deep Real-World Example */}
        {topic.advancedTitle && (
          <div id="advanced">
            <h3 className="text-xl font-serif font-bold text-foreground mb-3 not-prose">
              {topic.advancedTitle}
            </h3>
            {topic.advancedParagraphs && (
              <div className="space-y-3 mb-4">
                {topic.advancedParagraphs.map((p, i) => (
                  <React.Fragment key={i}>{p}</React.Fragment>
                ))}
              </div>
            )}
            <div className="not-prose my-4">
              <SyntaxHoverCode code={advancedExample} />
            </div>
          </div>
        )}

        {/* Spot The Bug Challenge */}
        {topic.spotTheBug && (
          <div id="spot-bug" className="p-6 rounded-2xl bg-indigo-500/5 border border-indigo-500/20 not-prose">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-2 text-indigo-800 dark:text-indigo-300 font-bold text-[12px] uppercase tracking-wider">
                <span>🎯</span>
                <span>Spot-The-Bug Challenge (Bus Drill)</span>
              </div>
              <button
                onClick={() => setShowBugExplanation(!showBugExplanation)}
                className="text-[12px] font-semibold text-primary-dark hover:underline cursor-pointer"
              >
                {showBugExplanation ? 'Hide Answer' : 'Reveal Explanation'}
              </button>
            </div>
            <p className="text-[13px] text-text-muted mb-3">
              Inspect this snippet. Why will this cause a scheduling deadlock, cluster failure, or reject Kubeflow validation?
            </p>
            <div className="my-3">
              <SyntaxHoverCode code={topic.spotTheBug.code} />
            </div>
            {showBugExplanation && (
              <div className="mt-3 p-3.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-[14px] text-foreground leading-relaxed animate-fade-in">
                <strong>Why this breaks:</strong> {topic.spotTheBug.explanation}
              </div>
            )}
          </div>
        )}

        {/* Instant Scenario Quiz */}
        {topic.quiz && (
          <div id="quiz" className="mt-12 not-prose">
            <Quiz
              title={topic.quiz.title || "Instant Diagnostic Knowledge Check"}
              questions={topic.quiz.questions}
            />
          </div>
        )}
      </section>

      {/* Navigation Footer */}
      <section className="mt-16 pt-8 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4 not-prose">
        {prevTopic ? (
          <Link
            href={`/kubernetes/${prevTopic.slug}`}
            className="group flex items-center px-4 py-2.5 rounded-xl border border-border bg-card hover:border-primary/40 transition-colors w-full sm:w-auto"
          >
            <span className="text-text-muted mr-3 transition-transform group-hover:-translate-x-1">←</span>
            <div className="flex flex-col text-left">
              <span className="text-[10px] uppercase tracking-wider text-text-muted font-semibold">Previous</span>
              <span className="text-[13px] font-medium text-foreground">{prevTopic.id}: {prevTopic.shortTitle}</span>
            </div>
          </Link>
        ) : (
          <Link
            href="/kubernetes"
            className="group flex items-center px-4 py-2.5 rounded-xl border border-border bg-card hover:border-primary/40 transition-colors w-full sm:w-auto"
          >
            <span className="text-text-muted mr-3 transition-transform group-hover:-translate-x-1">←</span>
            <div className="flex flex-col text-left">
              <span className="text-[10px] uppercase tracking-wider text-text-muted font-semibold">Back</span>
              <span className="text-[13px] font-medium text-foreground">Kubernetes Overview</span>
            </div>
          </Link>
        )}

        {nextTopic && (
          <Link
            href={`/kubernetes/${nextTopic.slug}`}
            className="group flex items-center px-4 py-2.5 rounded-xl border border-primary/20 bg-primary/5 hover:bg-primary/10 transition-colors w-full sm:w-auto text-right justify-end"
          >
            <div className="flex flex-col">
              <span className="text-[10px] uppercase tracking-wider text-primary-dark font-semibold">Next Topic</span>
              <span className="text-[13px] font-medium text-primary-dark">{nextTopic.id}: {nextTopic.shortTitle}</span>
            </div>
            <span className="text-primary-dark ml-3 transition-transform group-hover:translate-x-1">→</span>
          </Link>
        )}
      </section>
    </div>
  );
}
