'use client';

import React from 'react';
import Link from 'next/link';
import { kubernetesTopicsData } from '@/data/kubernetesTopics';

export default function KubernetesLandingPage() {
  // Group topics by module / section
  const sectionsMap = new Map<string, typeof kubernetesTopicsData>();
  kubernetesTopicsData.forEach(topic => {
    if (!sectionsMap.has(topic.section)) {
      sectionsMap.set(topic.section, []);
    }
    sectionsMap.get(topic.section)!.push(topic);
  });

  const sectionTitles = Array.from(sectionsMap.keys());

  return (
    <div className="flex flex-col pb-24 overflow-x-hidden w-full max-w-full">
      {/* Hero Section */}
      <section className="relative pt-2 pb-12 border-b border-border">
        <div className="flex items-center space-x-2 text-[12px] text-text-muted mb-4 font-mono">
          <span>Track</span>
          <span>/</span>
          <span className="text-primary-dark font-medium">Cloud-Native AI & Kubernetes</span>
        </div>

        <div className="flex flex-wrap items-center gap-2 mb-4">
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-primary/10 text-primary-dark border border-primary/20">
            29 Masterclass Topics
          </span>
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200">
            GSoC 2027 Ready
          </span>
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-amber-50 text-amber-700 border border-amber-200">
            Bus Commute Friendly
          </span>
        </div>

        <h1 className="text-4xl sm:text-5xl font-serif font-bold text-foreground tracking-tight mb-6">
          Kubernetes & Kubeflow Mastery
        </h1>

        <p className="text-[17px] sm:text-[18px] text-text-secondary leading-relaxed font-light max-w-3xl mb-8">
          A deeply intuitive, visual, and failure-first masterclass designed for high-conviction open-source contribution in <strong>Kubeflow SDK</strong>, <strong>Trainer v2</strong>, and <strong>MCP Server</strong>.
        </p>

        {/* 3-Pillar Visual Banner */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 not-prose mt-6">
          <div className="p-5 rounded-2xl bg-primary/5 border border-primary/15 flex flex-col justify-between">
            <div>
              <div className="text-2xl mb-2">🚨</div>
              <h3 className="font-serif font-bold text-foreground text-lg mb-1">The Crash Lab</h3>
              <p className="text-[13px] text-text-secondary leading-relaxed">
                Diagnose production breakdowns: Exit Code 137, pod evictions, and NCCL multi-node rendezvous hangs.
              </p>
            </div>
            <span className="text-[11px] font-mono text-primary-dark font-semibold mt-4">Forensic Mindset →</span>
          </div>

          <div className="p-5 rounded-2xl bg-amber-500/5 border border-amber-500/15 flex flex-col justify-between">
            <div>
              <div className="text-2xl mb-2">💡</div>
              <h3 className="font-serif font-bold text-foreground text-lg mb-1">Feynman Analogies</h3>
              <p className="text-[13px] text-text-secondary leading-relaxed">
                Unforgettable mental models: 3-Node Michelin Kitchens, Etcd Courtroom Stenographers, and Kubelet Foremen.
              </p>
            </div>
            <span className="text-[11px] font-mono text-amber-700 dark:text-amber-300 font-semibold mt-4">Zero Jargon →</span>
          </div>

          <div className="p-5 rounded-2xl bg-indigo-500/5 border border-indigo-500/15 flex flex-col justify-between">
            <div>
              <div className="text-2xl mb-2">🎯</div>
              <h3 className="font-serif font-bold text-foreground text-lg mb-1">Instant Scenario Quizzes</h3>
              <p className="text-[13px] text-text-secondary leading-relaxed">
                Rapid bus flash-drills with spot-the-bug challenges and instant explanatory feedback.
              </p>
            </div>
            <span className="text-[11px] font-mono text-indigo-700 dark:text-indigo-300 font-semibold mt-4">Active Recall →</span>
          </div>
        </div>
      </section>

      {/* Curriculum Grid */}
      <section className="mt-12 space-y-12">
        {sectionTitles.map((sectionTitle, sIdx) => {
          const topics = sectionsMap.get(sectionTitle) || [];
          return (
            <div key={sectionTitle} className="space-y-4">
              <div className="flex items-center space-x-3 pb-2 border-b border-border">
                <span className="font-mono text-xs font-bold text-primary-dark uppercase tracking-widest">
                  Module 0{sIdx + 1}
                </span>
                <h2 className="text-xl sm:text-2xl font-serif font-bold text-foreground">
                  {sectionTitle}
                </h2>
                <span className="text-xs text-text-muted ml-auto font-mono">
                  {topics.length} Lessons
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                {topics.map((topic) => (
                  <Link
                    key={topic.id}
                    href={`/kubernetes/${topic.slug}`}
                    className="group p-5 rounded-2xl border border-border bg-card hover:border-primary/40 hover:bg-primary/[0.02] transition-all duration-200 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-mono text-xs font-bold text-primary-dark">
                          {topic.id}
                        </span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider ${
                          topic.difficulty === 'Beginner'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : topic.difficulty === 'Intermediate'
                            ? 'bg-amber-50 text-amber-700 border border-amber-200'
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}>
                          {topic.difficulty}
                        </span>
                      </div>
                      <h3 className="font-serif font-bold text-foreground text-base group-hover:text-primary-dark transition-colors mb-2">
                        {topic.title}
                      </h3>
                      <p className="text-[13px] text-text-secondary line-clamp-2 leading-relaxed font-light">
                        {topic.description}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-border/50 flex items-center justify-between text-xs text-text-muted font-medium">
                      <span>{topic.feynmanAnalogy ? '💡 Analogy Included' : '📘 Core Lesson'}</span>
                      <span className="text-primary-dark group-hover:translate-x-1 transition-transform">
                        Read Lesson →
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
