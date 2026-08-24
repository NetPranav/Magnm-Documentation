import React from 'react';

export const topicK01Content = {
  description: "How Linux Namespaces and Control Groups (cgroups) create the magic illusion of containers without virtual machines.",
  feynmanAnalogy: {
    title: "The Truman Show of Linux Processes",
    text: "Imagine putting a person inside a Hollywood studio lot where every building, clock, and neighbor is a prop built just for them. They think they are the only person on Earth (Namespaces). Meanwhile, the studio director puts a strict calorie and electricity budget on their house (Cgroups). That is all a container is: a normal Linux process tricked by Namespaces into believing it owns the whole computer, and restrained by Cgroups from eating all its resources."
  },
  crashLab: {
    title: "The OOM Killer Meltdown (Exit Code 137)",
    symptom: "Your Python PyTorch training script instantly dies with 'Killed: 9' or Kubernetes status 'OOMKilled' (Exit Code 137).",
    rootCause: "The process exceeded its memory cgroup limit (memory.max). The Linux kernel Out-Of-Memory (OOM) Killer sent an uncatchable SIGKILL (Signal 9). 128 + 9 = 137.",
    diagnosticCommand: "dmesg -T | grep -i oom-killer"
  },
  paragraphs: [
    <p key="1">
      Containers are <strong>not real physical things</strong>. There is no such thing as a "container" inside the Linux kernel. A container is simply a standard Linux process that has been isolated using two fundamental kernel features:
    </p>,
    <ul key="2" className="list-disc pl-5 text-[15px] text-text-secondary leading-[1.8] space-y-2 mb-8">
      <li><strong>Linux Namespaces (What the process can SEE):</strong> Provides process isolation. PID namespace gives the process its own PID 1; NET namespace gives its own network interfaces and IP; MOUNT namespace gives its own root filesystem; IPC namespace gives isolated inter-process communication.</li>
      <li><strong>Control Groups (cgroups v2) (What the process can USE):</strong> Enforces resource metering and limits. Sets hard caps on CPU shares, memory allocation (<code>memory.max</code>), disk I/O throughput, and maximum spawned processes (PIDs).</li>
    </ul>,
    <p key="3">
      When you run an AI training job in Kubeflow, the trainer pod is isolated via namespaces and constrained via cgroups so that a runaway GPU job cannot starve the Kubernetes control plane or other tenant workloads.
    </p>
  ],
  basicExample: `#!/bin/bash
# Creating an isolated container illusion manually using Linux unshare

# 1. Create a new PID, Mount, and Network namespace
sudo unshare --fork --pid --mount-proc --net /bin/bash

# Inside the new namespace:
# Process sees itself as PID 1!
ps -ef
# Output:
# UID        PID  PPID  C STIME TTY          TIME CMD
# root         1     0  0 01:00 pts/0    00:00:00 /bin/bash`,
  advancedTitle: "Under the Hood: Cgroups v2 Resource Metering",
  advancedParagraphs: [
    <p key="1">
      Let's look at how Kubernetes enforces resource limits on physical worker nodes. In modern Linux distributions with cgroups v2, every Pod has a dedicated cgroup directory located in <code>/sys/fs/cgroup/kubepods.slice/</code>.
    </p>,
    <p key="2">
      If a model training script attempts to allocate 16GB of VRAM/RAM when its Kubernetes limit is 8GB, the kernel immediately intervenes:
    </p>
  ],
  advancedExample: `# Inspecting a Pod's cgroup v2 memory limit on the worker node
cat /sys/fs/cgroup/kubepods.slice/kubepods-pod_abc123.slice/memory.max
# Returns: 8589934592 (8 GiB in bytes)

# Checking current memory consumption
cat /sys/fs/cgroup/kubepods.slice/kubepods-pod_abc123.slice/memory.current
# Returns: 8580000000 (Approaching threshold...)

# If memory.current exceeds memory.max:
# Kernel invokes oom_killer -> sends SIGKILL (137) to the python worker!`,
  spotTheBug: {
    code: `apiVersion: v1
kind: Pod
metadata:
  name: train-lora-job
spec:
  containers:
  - name: trainer
    image: pytorch/pytorch:2.2.0
    resources:
      requests:
        memory: "16Gi"
      limits:
        memory: "8Gi" # <-- SPOT THE BUG!`,
    explanation: "Invalid Resource Configuration: The memory 'limit' (8Gi) is set LOWER than the memory 'request' (16Gi). Kubernetes API server will reject this Pod with a validation error because requests represent the minimum guaranteed reservation and must always be <= limits."
  },
  quiz: {
    title: "Instant Diagnostic Check: Linux Primitives",
    questions: [
      {
        question: "What is the primary difference between Linux Namespaces and Control Groups (cgroups)?",
        options: [
          "Namespaces limit CPU/RAM, while cgroups provide virtual disk storage.",
          "Namespaces isolate what a process can SEE (PIDs, network, mounts), while cgroups limit what a process can USE (CPU, memory, I/O).",
          "Namespaces are hypervisors, while cgroups are hardware emulators.",
          "Namespaces are used only for Docker, while cgroups are used only for Kubernetes."
        ],
        correctAnswerIndex: 1,
        explanation: "Namespaces provide visibility boundaries (isolating process trees, network stacks, and mount points), while cgroups enforce quantitative resource boundaries (capping memory, CPU cores, and I/O bandwidth)."
      },
      {
        question: "A Kubeflow training container suddenly terminates with Exit Code 137. What happened?",
        options: [
          "The Python script encountered a syntax error.",
          "The process was killed by Linux OOM Killer (SIGKILL signal 9, 128 + 9 = 137) because it exceeded its cgroup memory limit.",
          "The Kubernetes node ran out of disk space.",
          "The network connection was closed gracefully."
        ],
        correctAnswerIndex: 1,
        explanation: "Exit code 137 corresponds to fatal signal 9 (SIGKILL) triggered by 128 + 9. In Kubernetes, this almost always indicates the cgroup memory limit was breached and the kernel OOM killer executed the process."
      },
      {
        question: "Which Linux namespace allows a container to have its own independent IP address, routing table, and iptables rules?",
        options: [
          "PID Namespace",
          "MOUNT Namespace",
          "NET Namespace",
          "UTS Namespace"
        ],
        correctAnswerIndex: 2,
        explanation: "The NET (Network) namespace provides each container/pod with its own isolated network stack, virtual ethernet interface (veth), loopback device, and firewall routing rules."
      }
    ]
  }
};
