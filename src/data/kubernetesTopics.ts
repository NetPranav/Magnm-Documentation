import React from 'react';
import { topicK01Content } from './kubernetesContent/topicK01';
import { topicK02Content } from './kubernetesContent/topicK02';
import { topicK03Content } from './kubernetesContent/topicK03';
import { topicK04Content } from './kubernetesContent/topicK04';
import { topicK05Content } from './kubernetesContent/topicK05';
import { topicK06Content } from './kubernetesContent/topicK06';
import { topicK07Content } from './kubernetesContent/topicK07';
import { topicK08Content } from './kubernetesContent/topicK08';
import { topicK09Content } from './kubernetesContent/topicK09';
import { topicK10Content } from './kubernetesContent/topicK10';
import { topicK11Content } from './kubernetesContent/topicK11';
import { topicK12Content } from './kubernetesContent/topicK12';
import { topicK13Content } from './kubernetesContent/topicK13';
import { topicK14Content } from './kubernetesContent/topicK14';
import { topicK15Content } from './kubernetesContent/topicK15';
import { topicK16Content } from './kubernetesContent/topicK16';
import { topicK17Content } from './kubernetesContent/topicK17';
import { topicK18Content } from './kubernetesContent/topicK18';
import { topicK19Content } from './kubernetesContent/topicK19';
import { topicK20Content } from './kubernetesContent/topicK20';
import { topicK21Content } from './kubernetesContent/topicK21';
import { topicK22Content } from './kubernetesContent/topicK22';
import { topicK23Content } from './kubernetesContent/topicK23';
import { topicK24Content } from './kubernetesContent/topicK24';
import { topicK25Content } from './kubernetesContent/topicK25';
import { topicK26Content } from './kubernetesContent/topicK26';
import { topicK27Content } from './kubernetesContent/topicK27';
import { topicK28Content } from './kubernetesContent/topicK28';
import { topicK29Content } from './kubernetesContent/topicK29';

export interface KubernetesTopicData {
  id: string;
  slug: string;
  title: string;
  shortTitle: string;
  section: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  description: string;
  feynmanAnalogy?: {
    title: string;
    text: string;
  };
  crashLab?: {
    title: string;
    symptom: string;
    rootCause: string;
    diagnosticCommand: string;
  };
  paragraphs?: React.ReactNode[];
  basicExample?: string;
  advancedTitle?: string;
  advancedParagraphs?: React.ReactNode[];
  advancedExample?: string;
  spotTheBug?: {
    code: string;
    explanation: string;
  };
  quiz?: {
    title?: string;
    questions: {
      question: string;
      options: string[];
      correctAnswerIndex: number;
      explanation: string;
    }[];
  };
}

export const kubernetesTopicsData: KubernetesTopicData[] = [
  // Module 1: Raw Hardware & Linux Primitives (Zero to Cluster)
  {
    id: "K01",
    slug: "1-linux-namespaces-and-cgroups",
    title: "1. Linux Namespaces & Cgroups (The Container Illusion)",
    shortTitle: "Namespaces & Cgroups",
    section: "I. Raw Hardware & Linux Primitives",
    difficulty: "Beginner",
    ...topicK01Content,
  },
  {
    id: "K02",
    slug: "2-container-runtimes-cri-containerd-runc",
    title: "2. Container Runtimes: CRI, containerd, and runc",
    shortTitle: "Container Runtimes (CRI)",
    section: "I. Raw Hardware & Linux Primitives",
    difficulty: "Beginner",
    ...topicK02Content,
  },
  {
    id: "K03",
    slug: "3-the-3-node-cluster-architecture",
    title: "3. The 3-Node Architecture: Master + 2 Workers",
    shortTitle: "3-Node Architecture",
    section: "I. Raw Hardware & Linux Primitives",
    difficulty: "Beginner",
    ...topicK03Content,
  },
  {
    id: "K04",
    slug: "4-the-control-plane-brain",
    title: "4. The Control Plane Brain: apiserver, etcd & scheduler",
    shortTitle: "Control Plane Internals",
    section: "I. Raw Hardware & Linux Primitives",
    difficulty: "Intermediate",
    ...topicK04Content,
  },
  {
    id: "K05",
    slug: "5-the-worker-node-agents-kubelet-kube-proxy",
    title: "5. The Worker Node Agents: kubelet & kube-proxy",
    shortTitle: "Worker Node Agents",
    section: "I. Raw Hardware & Linux Primitives",
    difficulty: "Intermediate",
    ...topicK05Content,
  },

  // Module 2: Workload Primitives & The Crash Lab
  {
    id: "K06",
    slug: "6-pods-sidecars-and-lifecycle-hooks",
    title: "6. Pods, Sidecars & Lifecycle Hooks (preStop / postStart)",
    shortTitle: "Pods & Sidecars",
    section: "II. Workload Primitives & The Crash Lab",
    difficulty: "Beginner",
    ...topicK06Content,
  },
  {
    id: "K07",
    slug: "7-resource-allocation-requests-limits-and-qos",
    title: "7. Resource Guarantees: Requests, Limits & QoS Classes",
    shortTitle: "Requests, Limits & QoS",
    section: "II. Workload Primitives & The Crash Lab",
    difficulty: "Intermediate",
    ...topicK07Content,
  },
  {
    id: "K08",
    slug: "8-crash-lab-pod-failure-forensics",
    title: "8. The Crash Lab: Diagnosing CrashLoopBackOff & Evictions",
    shortTitle: "Crash Lab: Failure Forensics",
    section: "II. Workload Primitives & The Crash Lab",
    difficulty: "Intermediate",
    ...topicK08Content,
  },
  {
    id: "K09",
    slug: "9-deployments-replicasets-and-rollouts",
    title: "9. Deployments & Rolling Update Physics",
    shortTitle: "Deployments & Rollouts",
    section: "II. Workload Primitives & The Crash Lab",
    difficulty: "Beginner",
    ...topicK09Content,
  },
  {
    id: "K10",
    slug: "10-statefulsets-daemonsets-and-pvc-ordering",
    title: "10. StatefulSets & DaemonSets: Deterministic State",
    shortTitle: "StatefulSets & DaemonSets",
    section: "II. Workload Primitives & The Crash Lab",
    difficulty: "Intermediate",
    ...topicK10Content,
  },
  {
    id: "K11",
    slug: "11-batch-jobs-and-cronjobs",
    title: "11. Batch Jobs & CronJobs: The Foundation of ML Training",
    shortTitle: "Batch Jobs & CronJobs",
    section: "II. Workload Primitives & The Crash Lab",
    difficulty: "Beginner",
    ...topicK11Content,
  },

  // Module 3: Cluster Networking & Distributed Systems Physics
  {
    id: "K12",
    slug: "12-the-kubernetes-networking-axiom",
    title: "12. The Kubernetes Networking Axiom: Flat IP Routing",
    shortTitle: "Networking Axiom",
    section: "III. Cluster Networking & Distributed Systems",
    difficulty: "Intermediate",
    ...topicK12Content,
  },
  {
    id: "K13",
    slug: "13-cni-plugins-and-overlay-networks",
    title: "13. CNI Plugins & Pod-to-Pod Encapsulation",
    shortTitle: "CNI Plugins (Calico/Cilium)",
    section: "III. Cluster Networking & Distributed Systems",
    difficulty: "Advanced",
    ...topicK13Content,
  },
  {
    id: "K14",
    slug: "14-services-endpoints-and-kube-dns",
    title: "14. Services, Endpoints & Kube-DNS Resolution",
    shortTitle: "Services & Kube-DNS",
    section: "III. Cluster Networking & Distributed Systems",
    difficulty: "Beginner",
    ...topicK14Content,
  },
  {
    id: "K15",
    slug: "15-headless-services-and-distributed-training-rendezvous",
    title: "15. Headless Services & Distributed AI Rendezvous",
    shortTitle: "Headless Services (PyTorch/MPI)",
    section: "III. Cluster Networking & Distributed Systems",
    difficulty: "Advanced",
    ...topicK15Content,
  },
  {
    id: "K16",
    slug: "16-ingress-gateways-and-port-forwarding",
    title: "16. Ingress, Gateway API & Local Tunneling",
    shortTitle: "Ingress & Port-Forwarding",
    section: "III. Cluster Networking & Distributed Systems",
    difficulty: "Beginner",
    ...topicK16Content,
  },

  // Module 4: Storage, Security & Multi-Tenancy
  {
    id: "K17",
    slug: "17-configmaps-secrets-and-downward-api",
    title: "17. ConfigMaps, Secrets & Downward API",
    shortTitle: "ConfigMaps & Secrets",
    section: "IV. Storage, Security & Multi-Tenancy",
    difficulty: "Beginner",
    ...topicK17Content,
  },
  {
    id: "K18",
    slug: "18-storage-engine-pv-pvc-and-storageclasses",
    title: "18. Storage Engine: PV, PVC & CSI Dynamic Drivers",
    shortTitle: "Storage (PV / PVC / CSI)",
    section: "IV. Storage, Security & Multi-Tenancy",
    difficulty: "Intermediate",
    ...topicK18Content,
  },
  {
    id: "K19",
    slug: "19-security-serviceaccounts-and-rbac-policies",
    title: "19. Security, ServiceAccounts & Granular RBAC",
    shortTitle: "RBAC & ServiceAccounts",
    section: "IV. Storage, Security & Multi-Tenancy",
    difficulty: "Intermediate",
    ...topicK19Content,
  },

  // Module 5: Extending Kubernetes (The Operator Pattern)
  {
    id: "K20",
    slug: "20-the-declarative-reconciliation-loop",
    title: "20. The Declarative Reconciliation Loop",
    shortTitle: "Reconciliation Loop",
    section: "V. Extending Kubernetes (The Operator Pattern)",
    difficulty: "Intermediate",
    ...topicK20Content,
  },
  {
    id: "K21",
    slug: "21-custom-resource-definitions-crds",
    title: "21. Custom Resource Definitions (CRDs)",
    shortTitle: "CRD Schema & Validation",
    section: "V. Extending Kubernetes (The Operator Pattern)",
    difficulty: "Intermediate",
    ...topicK21Content,
  },
  {
    id: "K22",
    slug: "22-controller-architecture-in-go-controller-runtime",
    title: "22. Writing Controllers in Go with controller-runtime",
    shortTitle: "Controller Architecture (Go)",
    section: "V. Extending Kubernetes (The Operator Pattern)",
    difficulty: "Advanced",
    ...topicK22Content,
  },
  {
    id: "K23",
    slug: "23-crash-lab-webhook-and-controller-thrashing",
    title: "23. The Crash Lab: Webhooks & Controller Thrashing",
    shortTitle: "Crash Lab: Webhook Thrashing",
    section: "V. Extending Kubernetes (The Operator Pattern)",
    difficulty: "Advanced",
    ...topicK23Content,
  },

  // Module 6: Kubeflow Ecosystem & Cloud-Native AI Mastery
  {
    id: "K24",
    slug: "24-distributed-ai-physics-vs-web-apps",
    title: "24. Distributed AI Physics vs Standard Web Apps",
    shortTitle: "Distributed AI Physics",
    section: "VI. Kubeflow & Cloud-Native AI Mastery",
    difficulty: "Intermediate",
    ...topicK24Content,
  },
  {
    id: "K25",
    slug: "25-kubeflow-trainer-v2-and-the-trainjob-crd",
    title: "25. Kubeflow Trainer v2 & The TrainJob CRD",
    shortTitle: "Trainer v2 & TrainJob",
    section: "VI. Kubeflow & Cloud-Native AI Mastery",
    difficulty: "Advanced",
    ...topicK25Content,
  },
  {
    id: "K26",
    slug: "26-trainingruntime-and-cluster-templates",
    title: "26. TrainingRuntime & Declarative Cluster Templates",
    shortTitle: "TrainingRuntime Templates",
    section: "VI. Kubeflow & Cloud-Native AI Mastery",
    difficulty: "Intermediate",
    ...topicK26Content,
  },
  {
    id: "K27",
    slug: "27-multi-tenant-ai-scheduling-with-kueue",
    title: "27. Multi-Tenant AI Scheduling with Kueue",
    shortTitle: "Kueue & Gang Scheduling",
    section: "VI. Kubeflow & Cloud-Native AI Mastery",
    difficulty: "Advanced",
    ...topicK27Content,
  },
  {
    id: "K28",
    slug: "28-kubeflow-python-sdk-deep-dive",
    title: "28. Kubeflow Python SDK: Universal AI Workloads",
    shortTitle: "Kubeflow Python SDK",
    section: "VI. Kubeflow & Cloud-Native AI Mastery",
    difficulty: "Intermediate",
    ...topicK28Content,
  },
  {
    id: "K29",
    slug: "29-kubeflow-mcp-server-and-ai-agent-workflows",
    title: "29. Kubeflow MCP Server: AI Agents for ML Workloads",
    shortTitle: "Kubeflow MCP Server",
    section: "VI. Kubeflow & Cloud-Native AI Mastery",
    difficulty: "Advanced",
    ...topicK29Content,
  },
];
