import React from 'react';

export const topicK07Content = {
  description: "Understanding Kubernetes Resource Allocation: Requests vs Limits, QoS Classes (Guaranteed, Burstable, BestEffort), and CPU Throttling vs OOMKill.",
  feynmanAnalogy: {
    title: "The 3 Airline Seating Classes",
    text: "Think of Kubernetes Quality of Service (QoS) like airline seating: Guaranteed (First Class): Requests == Limits for CPU & Memory. Your seat is locked in; you will never be bumped. Burstable (Business Class): Requests < Limits. You have a guaranteed seat, but if the plane runs out of fuel (node memory pressure), you might get restricted. BestEffort (Standby Ticket): No requests, no limits. You ride for free when the plane is empty, but the second a First Class passenger arrives and space is tight, you are thrown out the emergency door (evicted/killed)."
  },
  crashLab: {
    title: "The Silent CPU Throttling Slump",
    symptom: "Your AI training job on an 8-core CPU node is running at 15% speed, but CPU utilization never shows 100%.",
    rootCause: "A strict 'limits.cpu: 1' was set. The Linux Completely Fair Scheduler (CFS) divides CPU time into 100ms periods. Once the multi-threaded PyTorch process consumes its 100ms quota (in just 12ms across 8 threads), it is hard-throttled for the remaining 88ms.",
    diagnosticCommand: "kubectl top pod <pod-name> && cat /sys/fs/cgroup/cpu.stat"
  },
  paragraphs: [
    <p key="1">
      Resource management in Kubernetes is governed by two fundamental concepts:
    </p>,
    <ul key="2" className="list-disc pl-5 text-[15px] text-text-secondary leading-[1.8] space-y-2 mb-8">
      <li><strong>Requests (Scheduling Reservation):</strong> What the pod is <em>guaranteed</em> to get. The <code>kube-scheduler</code> uses requests to find a node with enough capacity.</li>
      <li><strong>Limits (Hard Ceiling):</strong> The maximum amount of resource the container is allowed to consume on the physical node.</li>
      <li><strong>Compressible vs Incompressible Resources:</strong>
        <br />- <strong>CPU is Compressible:</strong> If you exceed your CPU limit, the Linux kernel simply throttles (slows down) clock cycles. Your process does not die.
        <br />- <strong>Memory is Incompressible:</strong> If you exceed your memory limit, the Linux kernel cannot slow down RAM. It instantly executes the <strong>OOM Killer</strong> (Exit Code 137).
      </li>
    </ul>
  ],
  basicExample: `apiVersion: v1
kind: Pod
metadata:
  name: gpu-training-workload
spec:
  containers:
  - name: trainer
    image: pytorch/pytorch:2.2.0
    resources:
      # Requests: Used by scheduler for placement
      requests:
        cpu: "4"
        memory: "16Gi"
        nvidia.com/gpu: "1"
      # Limits: Enforced by kernel cgroups
      limits:
        cpu: "8"
        memory: "32Gi"
        nvidia.com/gpu: "1"`,
  advancedTitle: "Quality of Service (QoS) Classes & oom_score_adj",
  advancedParagraphs: [
    <p key="1">
      Kubernetes automatically assigns every Pod one of three <strong>Quality of Service (QoS) classes</strong> based on how requests and limits are configured:
    </p>,
    <p key="2">
      When a node runs low on RAM (Node Memory Pressure), the kernel examines the <code>oom_score_adj</code> score to decide who to kill first:
    </p>
  ],
  advancedExample: `# The 3 QoS Tiers and their Eviction Priority:
# 1. Guaranteed: requests == limits (oom_score_adj = -997) -> KILLED LAST
# 2. Burstable: requests < limits   (oom_score_adj = 100 to 999) -> KILLED SECOND
# 3. BestEffort: no requests/limits (oom_score_adj = 1000) -> KILLED FIRST!

# Checking a Pod's assigned QoS class:
kubectl get pod train-lora-abc -o jsonpath='{.status.qosClass}'
# Output: Guaranteed`,
  spotTheBug: {
    code: `apiVersion: v1
kind: Pod
metadata:
  name: critical-production-trainer
spec:
  containers:
  - name: worker
    image: pytorch/pytorch:latest
    resources:
      limits:
        memory: "32Gi" # No memory requests set! <-- SPOT THE BUG!`,
    explanation: "Unintended Burstable / BestEffort Behavior: When limits are set without requests, Kubernetes automatically defaults 'requests = limits'. However, omitting CPU requests/limits means this pod gets QoS 'Burstable' instead of 'Guaranteed', making it vulnerable to node eviction during memory pressure."
  },
  quiz: {
    title: "Instant Diagnostic Check: Resource Allocation & QoS",
    questions: [
      {
        question: "What happens when a container exceeds its CPU limit vs when it exceeds its Memory limit?",
        options: [
          "CPU excess restarts the pod; Memory excess slows it down.",
          "CPU excess results in throttling (process slowed down); Memory excess results in OOMKill (process terminated with Exit Code 137).",
          "Both cause immediate OOMKill.",
          "Both are ignored by the Linux kernel."
        ],
        correctAnswerIndex: 1,
        explanation: "CPU is a compressible resource (the CFS scheduler throttles CPU execution time). Memory is incompressible; exceeding memory limits triggers the kernel Out-Of-Memory Killer."
      },
      {
        question: "Which Pod will Kubernetes evict FIRST when a worker node runs out of physical RAM?",
        options: [
          "A Guaranteed QoS Pod (requests == limits)",
          "A BestEffort QoS Pod (no requests or limits specified, oom_score_adj = 1000)",
          "A Kube-system Control Plane Pod",
          "A Burstable QoS Pod"
        ],
        correctAnswerIndex: 1,
        explanation: "BestEffort pods have the highest oom_score_adj (1000) and are the first to be terminated and evicted when a node experiences memory pressure."
      },
      {
        question: "How does the kube-scheduler determine if a node has enough room to accept a new Pod?",
        options: [
          "By checking the node's current real-time CPU usage.",
          "By calculating the sum of resource 'requests' of all existing pods on the node vs the node's allocatable capacity.",
          "By checking the node's resource 'limits'.",
          "By pinging the node over ICMP."
        ],
        correctAnswerIndex: 1,
        explanation: "The scheduler makes placement decisions strictly based on resource 'requests' compared against the node's total allocatable capacity, not instantaneous real-time utilization or limits."
      }
    ]
  }
};
