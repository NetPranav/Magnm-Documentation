'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { kubernetesTopicsData } from '@/data/kubernetesTopics';
import { topicsData } from '@/data/topics';

export default function DynamicTabBranding() {
  const pathname = usePathname();

  useEffect(() => {
    const isKubernetes = pathname.startsWith('/kubernetes');

    // 1. Determine Tab Title
    if (isKubernetes) {
      const slug = pathname.replace('/kubernetes/', '').replace('/kubernetes', '');
      const k8sTopic = kubernetesTopicsData.find((t) => t.slug === slug);
      if (k8sTopic) {
        document.title = `Kubernetes - ${k8sTopic.title}`;
      } else {
        document.title = "Kubernetes - Masterclass";
      }
    } else {
      const slug = pathname.replace('/', '');
      const nodeTopic = topicsData.find((t) => t.slug === slug);
      if (nodeTopic) {
        document.title = `Node.js - ${nodeTopic.title}`;
      } else {
        document.title = "Node.js - Deep Dive";
      }
    }

    // 2. Determine Dynamic Favicon
    const faviconUrl = isKubernetes ? '/k8s-favicon.svg' : '/nodejs-favicon.svg';

    let link: HTMLLinkElement | null = document.querySelector("link[rel*='icon']");
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.head.appendChild(link);
    }
    link.type = 'image/svg+xml';
    link.href = `${faviconUrl}?v=${Date.now()}`; // cache-bust for instant switch
  }, [pathname]);

  return null;
}
