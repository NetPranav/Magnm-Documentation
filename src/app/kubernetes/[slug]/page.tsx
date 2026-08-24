'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import KubernetesTopicTemplate from '@/components/KubernetesTopicTemplate';

export default function KubernetesTopicPage() {
  const params = useParams();
  const slug = typeof params?.slug === 'string' ? params.slug : '';

  return <KubernetesTopicTemplate slug={slug} />;
}
