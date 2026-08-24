import React from 'react';

export const topicK06Content = {
  description: "The atomic unit of Kubernetes: Multi-container Pods, InitContainers, shared IPC/network namespaces, and lifecycle hooks (preStop / postStart).",
  feynmanAnalogy: {
    title: "The Bento Box & The Kitchen Prep Station",
    text: "A Pod is not a single container; it is a Bento Box. Inside the box, you can place multiple dishes (containers) that share the same physical container compartment (localhost network and shared disk volumes). Before the Bento Box is served, the Prep Station (InitContainer) washes the vegetables and prepares the sauce (downloads datasets/weights). When the meal is done, the Clean-up Crew (preStop hook) neatly stores the leftovers (saves training checkpoints) before the box is thrown away."
  },
  crashLab: {
    title: "The Corrupted Checkpoint Disaster (Premature SIGKILL)",
    symptom: "A 4-day deep learning training job is preempted or evicted by the cluster. Upon restarting, the latest model checkpoint file is half-written and corrupt.",
    rootCause: "Kubernetes sent SIGTERM, waited the default 30-second 'terminationGracePeriodSeconds', and then immediately sent an uncatchable SIGKILL. The 10GB checkpoint needed 90 seconds to flush to disk.",
    diagnosticCommand: "kubectl describe pod <pod-name> | grep -E 'Termination Grace Period|Exit Code'"
  },
  paragraphs: [
    <p key="1">
      Why does Kubernetes deploy <strong>Pods</strong> instead of raw, individual containers?
    </p>,
    <p key="2">
      Because in real-world distributed applications, processes often need to work in close physical proximity. All containers inside a single Pod share:
    </p>,
    <ul key="3" className="list-disc pl-5 text-[15px] text-text-secondary leading-[1.8] space-y-2 mb-8">
      <li><strong>Shared Network Namespace (`localhost`):</strong> Containers in the same Pod communicate over <code>localhost</code> on different ports with zero network latency.</li>
      <li><strong>Shared Storage Volumes (`emptyDir` / PVC):</strong> Containers can mount the same directory to share datasets, logs, or UNIX sockets.</li>
      <li><strong>Shared IPC & Process Namespace:</strong> With <code>shareProcessNamespace: true</code>, containers can view and signal each other's processes.</li>
      <li><strong>InitContainers:</strong> Specialized containers that run to completion sequentially <em>before</em> any app containers start (ideal for downloading model weights or waiting for database readiness).</li>
    </ul>
  ],
  basicExample: `apiVersion: v1
kind: Pod
metadata:
  name: kubeflow-trainer-pod
spec:
  # 1. InitContainer downloads model weights before training starts
  initContainers:
  - name: hf-model-downloader
    image: huggingface/downloader:latest
    command: ["python", "-m", "download_weights", "--model", "google/gemma-2b"]
    volumeMounts:
    - name: model-cache
      mountPath: /models

  # 2. Main Training Container uses pre-downloaded weights
  containers:
  - name: pytorch-trainer
    image: pytorch/pytorch:2.2.0
    command: ["torchrun", "train.py", "--model-dir", "/models"]
    volumeMounts:
    - name: model-cache
      mountPath: /models

  volumes:
  - name: model-cache
    emptyDir: {}`,
  advancedTitle: "Graceful Shutdown: The preStop Hook & Termination Grace Period",
  advancedParagraphs: [
    <p key="1">
      When a node is drained, scaled down, or preempted by a cloud spot instance, Kubernetes begins the <strong>Termination Sequence</strong>:
    </p>,
    <p key="2">
      <code>Execute preStop Hook &rarr; Send SIGTERM &rarr; Wait terminationGracePeriodSeconds &rarr; Send SIGKILL</code>.
      For machine learning training workloads, configuring a generous grace period and a <code>preStop</code> script is the difference between a clean epoch save and catastrophic data loss:
    </p>
  ],
  advancedExample: `apiVersion: v1
kind: Pod
metadata:
  name: distributed-trainer-worker
spec:
  # Allow up to 300 seconds (5 mins) for checkpoint flush
  terminationGracePeriodSeconds: 300
  containers:
  - name: trainer
    image: pytorch/pytorch:2.2.0
    lifecycle:
      preStop:
        exec:
          # Trigger emergency checkpoint save before SIGTERM
          command: ["python", "/workspace/emergency_checkpoint.py"]`,
  spotTheBug: {
    code: `apiVersion: v1
kind: Pod
metadata:
  name: multi-container-worker
spec:
  initContainers:
  - name: init-dataset
    image: busybox
    command: ["sh", "-c", "sleep 3600"] # <-- SPOT THE HUNG INIT BUG!
  containers:
  - name: trainer
    image: pytorch/pytorch:latest`,
    explanation: "Hung InitContainer: InitContainers must exit with status 0 before the main container can start. An initContainer running an infinite loop (like 'sleep 3600') blocks the Pod forever in status 'Init:0/1', preventing the main training container from ever launching."
  },
  quiz: {
    title: "Instant Diagnostic Check: Pods & Lifecycle Hooks",
    questions: [
      {
        question: "How do two containers in the same Kubernetes Pod communicate with each other over the network?",
        options: [
          "Through an external public load balancer.",
          "Over 'localhost' using different port numbers, because they share the same Network namespace.",
          "They cannot communicate over the network.",
          "Through SSH keys."
        ],
        correctAnswerIndex: 1,
        explanation: "Containers inside the same Pod share the same Linux NET namespace, meaning they share the same IP address and communicate with each other instantly via localhost:port."
      },
      {
        question: "What happens if an InitContainer fails with a non-zero exit code?",
        options: [
          "Kubernetes ignores the failure and starts the main container anyway.",
          "Kubernetes restarts the InitContainer according to the Pod's restartPolicy, keeping the main container in 'Init:CrashLoopBackOff'.",
          "The node reboots.",
          "The cluster deletes the namespace."
        ],
        correctAnswerIndex: 1,
        explanation: "All InitContainers must succeed with exit code 0 sequentially. If an InitContainer fails, Kubelet restarts it until it succeeds, blocking the main app containers from starting."
      },
      {
        question: "What is the exact signal sequence Kubernetes uses during Pod termination?",
        options: [
          "SIGKILL immediately.",
          "Execute preStop hook (if defined) -> Send SIGTERM -> Wait terminationGracePeriodSeconds -> Send SIGKILL.",
          "Send SIGINT -> Reboot container.",
          "Send SIGSTOP -> Pause container."
        ],
        correctAnswerIndex: 1,
        explanation: "Kubernetes first runs the preStop hook, then sends SIGTERM to allow graceful cleanup. If the process is still running after terminationGracePeriodSeconds, it sends an uncatchable SIGKILL (Signal 9)."
      }
    ]
  }
};
