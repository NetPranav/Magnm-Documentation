import React from 'react';

export const topicK27Content = {
  description: "Multi-tenant GPU orchestration: Kueue architecture, LocalQueues, ClusterQueues, dynamic resource flavor sharing, preemption, and Gang Scheduling.",
  feynmanAnalogy: {
    title: "The Air Traffic Control Tower & Runway Queues",
    text: "Imagine an airport with 8 runways (GPU Nodes) and 20 planes waiting to take off (Distributed Training Jobs). If all planes rush the runways at once, they will crash and block the airport forever (Deadlock). Kueue is the Air Traffic Control Tower: Plane A (Data Science team) joins Runway Queue 1 (LocalQueue). The Tower (ClusterQueue) checks if 4 contiguous runways are free. The second they are free, the Tower gives immediate all-or-nothing clearance (Gang Scheduling). If a VIP Emergency Flight arrives (High Priority Job), the Tower safely tells a low-priority plane to taxi back to the hanger (Preemption)."
  },
  crashLab: {
    title: "The Inadmissible Queue Freeze (Workload Suspended)",
    symptom: "You submit a Kubeflow TrainJob, but it sits in status 'Suspended' and no Pods are ever created.",
    rootCause: "Kueue operates by setting 'spec.suspend: true' on TrainJobs until GPU quota is granted. If the referenced LocalQueue does not exist or the ClusterQueue has reached its GPU quota limit, the job remains suspended in queue.",
    diagnosticCommand: "kubectl get workloads -n kubeflow && kubectl describe clusterqueue"
  },
  paragraphs: [
    <p key="1">
      Modern AI clusters contain expensive hardware accelerators (NVIDIA H100s, A100s, TPUs). Organizations cannot afford to let one team monopolize 100% of GPUs while other jobs starve.
    </p>,
    <p key="2">
      <strong>Kueue</strong> is the Kubernetes-native job queueing system governed by 3 abstractions:
    </p>,
    <ul key="3" className="list-disc pl-5 text-[15px] text-text-secondary leading-[1.8] space-y-2 mb-8">
      <li><strong>`LocalQueue` (Namespace-Scoped):</strong> The point of submission for developers within their namespace (e.g. <code>nlp-team-queue</code>).</li>
      <li><strong>`ClusterQueue` (Cluster-Scoped):</strong> The central pool of computing resources (e.g. 64x NVIDIA A100 GPUs) governing quotas, fair-sharing, and preemption policies.</li>
      <li><strong>`Workload`:</strong> The internal Kueue object representing the resource request of a <code>TrainJob</code>. Kueue gates the job (via <code>suspend: true</code>) until all required GPUs are reserved.</li>
    </ul>
  ],
  basicExample: `apiVersion: train.kubeflow.org/v2
kind: TrainJob
metadata:
  name: llama3-70b-finetune
  namespace: nlp-team
  labels:
    # Routes this TrainJob to the team's dedicated Kueue queue!
    kueue.x-k8s.io/queue-name: nlp-local-queue
spec:
  trainer:
    numNodes: 4
    resourcesPerNode:
      nvidia.com/gpu: "8"`,
  advancedTitle: "Dynamic Flavor Borrowing & Cohort Sharing",
  advancedParagraphs: [
    <p key="1">
      What happens if the Computer Vision team is on vacation and their 32 GPUs are sitting completely idle?
    </p>,
    <p key="2">
      Kueue supports <strong>Cohort Borrowing</strong>: the NLP team can dynamically borrow the unused GPUs. However, the second the CV team submits a job, Kueue preempts or reclaims the borrowed capacity automatically:
    </p>
  ],
  advancedExample: `# Checking Kueue cluster queue capacity & live utilization:
kubectl get clusterqueues

# Output:
# NAME            COHORT       PENDING WORKLOADS   ADMITTED WORKLOADS
# gpu-cluster-q   ai-research  2                   6

# Inspecting pending workloads in queue:
kubectl get workloads -A
# NAME                   QUEUE             ADMITTED   AGE
# job-llama-workload-0   nlp-local-queue   true       15m
# job-gemma-workload-1   nlp-local-queue   false      2m (Waiting for GPUs!)`,
  spotTheBug: {
    code: `apiVersion: train.kubeflow.org/v2
kind: TrainJob
metadata:
  name: hung-job
  labels:
    kueue.x-k8s.io/queue-name: wrong-queue-name # <-- SPOT THE TYPO BUG!
spec:
  trainer:
    numNodes: 1`,
    explanation: "Non-Existent LocalQueue: If 'kueue.x-k8s.io/queue-name' references a LocalQueue that does not exist in the namespace, Kueue will never admit the workload, leaving the TrainJob suspended forever without creating any Pods."
  },
  quiz: {
    title: "Instant Diagnostic Check: Kueue & AI Scheduling",
    questions: [
      {
        question: "How does Kueue prevent a TrainJob from scheduling pods before GPU quota is available?",
        options: [
          "By deleting the cluster.",
          "By keeping the TrainJob in a suspended state ('spec.suspend: true') until the required quota is admitted in the ClusterQueue.",
          "By changing the Docker image tag.",
          "By turning off the worker nodes."
        ],
        correctAnswerIndex: 1,
        explanation: "Kueue holds jobs in a suspended state (spec.suspend = true) until all requested resources are available and admitted by the ClusterQueue."
      },
      {
        question: "What is 'Cohort Borrowing' in Kueue?",
        options: [
          "A method for sharing passwords.",
          "A feature allowing teams in the same cohort to borrow idle GPU quotas from other teams, maximizing cluster utilization.",
          "A tool for downloading datasets.",
          "A type of Linux cgroup."
        ],
        correctAnswerIndex: 1,
        explanation: "Cohorts allow multiple ClusterQueues to borrow unused quota from each other, ensuring high hardware efficiency across teams."
      },
      {
        question: "What is the scope of a LocalQueue vs a ClusterQueue?",
        options: [
          "LocalQueue is namespace-scoped; ClusterQueue is cluster-scoped.",
          "LocalQueue is for Windows; ClusterQueue is for Mac.",
          "LocalQueue costs money; ClusterQueue is free.",
          "There is no difference."
        ],
        correctAnswerIndex: 0,
        explanation: "LocalQueues live inside namespaces where users submit jobs, while ClusterQueues are global cluster objects defining aggregate resource pools."
      }
    ]
  }
};
