import React from 'react';

export const topicK08Content = {
  description: "The Senior SRE Crash Lab: Forensic triage matrix for CrashLoopBackOff, ImagePullBackOff, Pending, Evicted, and Exit Code forensics.",
  feynmanAnalogy: {
    title: "The SRE Crime Scene Investigation (CSI)",
    text: "When a Pod dies, treat it like a crime scene investigation. Do not guess! The crime scene always leaves 4 immutable clues: 1. Pod Status (The Crime Scene Tape: Pending, Evicted, CrashLoopBackOff), 2. Exit Code (The Autopsy Cause of Death: 0, 1, 137, 143), 3. LastState & Termination Reason (The Coroner's Report: OOMKilled, Error), 4. Kubelet Events (The Eyewitness Log)."
  },
  crashLab: {
    title: "The CrashLoopBackOff Autopsy Matrix",
    symptom: "A container starts, crashes after 2 seconds, and Kubelet enters an exponential backoff loop: CrashLoopBackOff (10s, 20s, 40s... up to 5 mins).",
    rootCause: "The container process exited with non-zero exit code. Kubelet respects 'restartPolicy: Always' by restarting it, but exponentially delays each restart to prevent CPU thrashing.",
    diagnosticCommand: "kubectl logs <pod-name> --previous && kubectl describe pod <pod-name>"
  },
  paragraphs: [
    <p key="1">
      Mastering Kubernetes debugging requires a systematic diagnostic mental model. When a Pod is not running, follow this 4-step triage flow:
    </p>,
    <ul key="2" className="list-disc pl-5 text-[15px] text-text-secondary leading-[1.8] space-y-2 mb-8">
      <li><strong>Step 1: Check Pod Status (`kubectl get pods`):</strong> Is it <code>Pending</code> (Scheduling issue), <code>ImagePullBackOff</code> (Registry/Auth issue), <code>CrashLoopBackOff</code> (Application code crash), or <code>Evicted</code> (Node resource pressure)?</li>
      <li><strong>Step 2: Inspect Kubelet Events (`kubectl describe pod`):</strong> Scroll to the bottom <code>Events:</code> table to see if volume mounts failed, taints repelled the pod, or probes failed.</li>
      <li><strong>Step 3: Read Previous Container Logs (`kubectl logs --previous`):</strong> If the container crashed, normal logs might be empty because a new instance just started. <code>--previous</code> retrieves stdout/stderr from the dead container instance.</li>
      <li><strong>Step 4: Decode Exit Codes:</strong>
        <br />- <strong>Exit Code 0:</strong> Finished successfully (or batch script terminated early).
        <br />- <strong>Exit Code 1 / 2:</strong> Application exception, missing dependencies, syntax error.
        <br />- <strong>Exit Code 137 (128 + 9):</strong> SIGKILL (OOMKilled by kernel or Kubelet).
        <br />- <strong>Exit Code 143 (128 + 15):</strong> SIGTERM (Graceful shutdown request).
      </li>
    </ul>
  ],
  basicExample: `# Step 1: Check high-level pod health
kubectl get pods -n kubeflow

# Step 2: Inspect deep events and last state (Coroner report)
kubectl describe pod trainjob-worker-0 -n kubeflow | grep -A 10 "Last State:"

# Step 3: Fetch logs from the crashed container instance
kubectl logs trainjob-worker-0 -n kubeflow -c trainer --previous

# Step 4: Stream live cluster-wide error events
kubectl get events -n kubeflow --sort-by='.metadata.creationTimestamp'`,
  advancedTitle: "Diagnosing Silent Python Crashes in Distributed AI Jobs",
  advancedParagraphs: [
    <p key="1">
      In multi-node PyTorch or Kubeflow training jobs, Python buffers standard output by default. If a CUDA initialization error or segmentation fault occurs, the process dies before flushing Python's stdout buffer, leaving <code>kubectl logs</code> completely empty!
    </p>,
    <p key="2">
      Always set <code>PYTHONUNBUFFERED=1</code> in container specs to ensure error tracebacks reach Kubelet before process termination:
    </p>
  ],
  advancedExample: `apiVersion: v1
kind: Pod
metadata:
  name: robust-trainer
spec:
  containers:
  - name: trainer
    image: pytorch/pytorch:2.2.0
    env:
    # 1. Force Python to flush logs immediately
    - name: PYTHONUNBUFFERED
      value: "1"
    # 2. Print full CUDA crash tracebacks
    - name: CUDA_LAUNCH_BLOCKING
      value: "1"
    # 3. Print NCCL distributed communication logs
    - name: NCCL_DEBUG
      value: "INFO"`,
  spotTheBug: {
    code: `# Inspecting a dead pod:
# Last State: Terminated
#   Reason: OOMKilled
#   Exit Code: 137
#   Started: Sun, 23 Aug 2026 12:00:00
#   Finished: Sun, 23 Aug 2026 12:05:00
#
# Developer response:
kubectl logs my-crashed-pod # <-- SPOT THE FORENSIC MISTAKE!`,
    explanation: "Forensic Command Mistake: When a pod is in CrashLoopBackOff and has restarted, running 'kubectl logs' inspects the NEWLY started container (which may be empty or starting up). To see the crash traceback that caused the OOMKill or exception, you MUST pass '--previous' ('kubectl logs my-crashed-pod --previous')."
  },
  quiz: {
    title: "Instant Diagnostic Check: Failure Forensics",
    questions: [
      {
        question: "A Pod has status 'Pending' and 'kubectl describe pod' shows '0/3 nodes available: 1 node has untolerated taint, 2 nodes have insufficient memory'. What is the root cause?",
        options: [
          "The Docker image tag is invalid.",
          "The kube-scheduler cannot place the Pod because available nodes either have taints or lack enough free memory requests.",
          "The container Python script threw a ZeroDivisionError.",
          "The Pod's readiness probe failed."
        ],
        correctAnswerIndex: 1,
        explanation: "Pending status before container creation indicates a scheduling blockage. The scheduler predicates filtered out all nodes due to taints and lack of allocatable memory requests."
      },
      {
        question: "Why should you pass the '--previous' flag to 'kubectl logs' when diagnosing a CrashLoopBackOff?",
        options: [
          "To speed up network transfer.",
          "To view logs from the previous container instance that actually crashed, rather than the fresh container instance that just restarted.",
          "To view logs from other nodes.",
          "To decrypt SSL traffic."
        ],
        correctAnswerIndex: 1,
        explanation: "When a container crashes and restarts, the current container has a fresh stdout stream. The '--previous' flag instructs Kubelet to read the preserved log file from the terminated container instance."
      },
      {
        question: "What does Exit Code 143 signify in Kubernetes container diagnostics?",
        options: [
          "A segmentation fault.",
          "SIGTERM (128 + 15 = 143), indicating the container received a graceful termination signal from Kubernetes.",
          "Permission denied in Linux.",
          "File not found error."
        ],
        correctAnswerIndex: 1,
        explanation: "Exit code 143 corresponds to standard signal 15 (SIGTERM: 128 + 15 = 143), indicating that Kubernetes asked the container to shut down (e.g. during rollout or node drain)."
      }
    ]
  }
};
