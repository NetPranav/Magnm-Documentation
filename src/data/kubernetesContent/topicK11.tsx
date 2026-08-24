import React from 'react';

export const topicK11Content = {
  description: "Run-to-completion workloads: Kubernetes Jobs, CronJobs, parallelism, completions, backoffLimit, and the heritage of Kubeflow TrainJob.",
  feynmanAnalogy: {
    title: "The One-Time Construction Contract",
    text: "A Deployment is like a 24/7 Security Guard: if they fall asleep or go home (process exits with code 0), Kubernetes wakes them up and restarts them forever. A Job is a One-Time Construction Contractor: you hire them to build a wall (run a script). When they finish (Exit Code 0), they shake hands and leave. Kubernetes records 'Completed' and NEVER restarts them again."
  },
  crashLab: {
    title: "The Infinite Job Restart Loop (restartPolicy: Always)",
    symptom: "You submit a batch Python processing Job, but when the script finishes successfully (Exit Code 0), Kubelet instantly restarts the container, running the job again in an infinite loop.",
    rootCause: "The Pod template specified 'restartPolicy: Always' (the default for Deployments). Kubernetes Jobs strictly require 'restartPolicy: OnFailure' or 'restartPolicy: Never'.",
    diagnosticCommand: "kubectl get job <job-name> -o yaml | grep restartPolicy"
  },
  paragraphs: [
    <p key="1">
      Unlike long-running web applications, machine learning training and data ETL are <strong>batch workloads</strong>: they run for a finite duration (minutes, hours, or days), produce an output (model weights / processed parquet files), and then terminate.
    </p>,
    <p key="2">
      The standard Kubernetes <code>Job</code> controller manages this lifecycle using key primitives:
    </p>,
    <ul key="3" className="list-disc pl-5 text-[15px] text-text-secondary leading-[1.8] space-y-2 mb-8">
      <li><strong>`completions` & `parallelism`:**</strong> Run $N$ total tasks with $M$ worker pods in parallel (e.g. 10 video processing tasks with 3 parallel workers).</li>
      <li><strong>`backoffLimit`:**</strong> The number of retries before marking the Job as permanently failed (default is 6 retries with exponential backoff).</li>
      <li><strong>`activeDeadlineSeconds`:**</strong> A hard timeout ceiling. If a training job gets stuck in an infinite gradient loop or deadlock, Kubernetes forcefully terminates the job after the deadline expires.</li>
      <li><strong>`ttlSecondsAfterFinished`:**</strong> Automatically deletes finished or failed job pods after $X$ seconds to prevent etcd from being cluttered with thousands of dead pod records.</li>
    </ul>
  ],
  basicExample: `apiVersion: batch/v1
kind: Job
metadata:
  name: dataset-preprocessing-job
spec:
  completions: 4        # 4 total chunks must finish
  parallelism: 2        # Run 2 chunks at a time
  backoffLimit: 3       # Max 3 retries on error
  activeDeadlineSeconds: 1800 # 30 min hard timeout
  ttlSecondsAfterFinished: 300 # Auto-delete 5 min after completion
  template:
    spec:
      restartPolicy: OnFailure # Required for Jobs!
      containers:
      - name: preprocessor
        image: python:3.11-slim
        command: ["python", "-c", "import time; print('Processing batch chunk...'); time.sleep(5)"]`,
  advancedTitle: "From Kubernetes Job to Kubeflow TrainJob",
  advancedParagraphs: [
    <p key="1">
      Why couldn't standard Kubernetes <code>Job</code> handle distributed AI training?
    </p>,
    <p key="2">
      Because standard Jobs treat workers independently. In distributed PyTorch (DDP), if 1 worker crashes, the entire distributed cluster hangs waiting for all-reduce communication. This limitation led directly to the creation of <strong>Kubeflow Trainer v2 (TrainJob)</strong> and <strong>JobSet</strong>, which coordinate gang scheduling and unified restart policies across all distributed ranks.
    </p>
  ],
  advancedExample: `# Comparing standard Job vs Kubeflow TrainJob:

# Standard K8s Job:
# - Pods do not know each other's network rank
# - Independent failures (other pods keep running blindly)

# Kubeflow TrainJob (built on JobSet):
# - Explicit MASTER_ADDR, MASTER_PORT, RANK, and WORLD_SIZE injection
# - Coordinated failure: If Rank 0 dies, all workers restart together
# - Native GPU scheduling & LeaderWorkerSet orchestration`,
  spotTheBug: {
    code: `apiVersion: batch/v1
kind: Job
metadata:
  name: model-eval-job
spec:
  template:
    spec:
      restartPolicy: Always # <-- SPOT THE JOB SPEC BUG!
      containers:
      - name: evaluator
        image: python:3.11`,
    explanation: "Invalid Job Restart Policy: Kubernetes Jobs reject 'restartPolicy: Always' with an admission error. Jobs represent finite workloads and only accept 'OnFailure' (restart container on non-zero exit) or 'Never' (create a brand new Pod on failure)."
  },
  quiz: {
    title: "Instant Diagnostic Check: Batch Jobs",
    questions: [
      {
        question: "Which 'restartPolicy' values are valid for a Kubernetes Job?",
        options: [
          "'Always' only",
          "'OnFailure' and 'Never'",
          "'RestartOnCrash'",
          "'Transient'"
        ],
        correctAnswerIndex: 1,
        explanation: "Jobs only accept 'OnFailure' or 'Never'. 'Always' is invalid because it would cause the completed job to restart in an infinite loop."
      },
      {
        question: "What is the purpose of 'ttlSecondsAfterFinished' in a Kubernetes Job?",
        options: [
          "It limits the duration of the container execution.",
          "It automatically cleans up and deletes completed or failed Job and Pod objects from the cluster after the specified number of seconds.",
          "It delays the start of the Job.",
          "It restarts the job after a timeout."
        ],
        correctAnswerIndex: 1,
        explanation: "ttlSecondsAfterFinished allows Kubernetes to automatically garbage collect finished Jobs and their pods, preventing etcd database bloat."
      },
      {
        question: "Why was the standard Kubernetes Job insufficient for multi-node distributed AI training (PyTorch / MPI)?",
        options: [
          "Jobs cannot run Python code.",
          "Standard Jobs treat worker pods independently without gang scheduling or coordinated rank failure, causing distributed training to hang indefinitely when one node fails.",
          "Jobs cannot access CPU memory.",
          "Jobs can only run on 1 node."
        ],
        correctAnswerIndex: 1,
        explanation: "Distributed training requires gang scheduling (all workers start together) and coordinated failure recovery (if one rank crashes, the whole group must restart to avoid all-reduce deadlocks)."
      }
    ]
  }
};
