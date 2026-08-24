import React from 'react';

export const topicK25Content = {
  description: "Next-gen distributed training: Kubeflow Trainer v2 architecture, the unified TrainJob CRD, LeaderWorkerSet (LWS) integration, and status reconciliation.",
  feynmanAnalogy: {
    title: "The Universal Master General & Unified Workload Blueprint",
    text: "In the past, Kubeflow had 5 separate fractured armies: PyTorchJob, TFJob, MPIJob, XGBoostJob, and MXNetJob. Each had its own bugs and custom controllers. Kubeflow Trainer v2 retired the old generals and crowned a single Universal Master General: the TrainJob. You write ONE unified training blueprint (specifying trainer, runtime, and dataset), and the TrainJob controller handles PyTorch, Hugging Face, DeepSpeed, JAX, and MPI through standardized runtime plugins."
  },
  crashLab: {
    title: "The Runtime Snapshot GVK Loss Bug (Issue #3921)",
    symptom: "A TrainJob is created with a TrainingRuntime, but subsequent controller reconciliations fail with: 'runtime snapshot GVK loss breaks TrainJob reconciliation on subsequent syncs'.",
    rootCause: "When the controller took an in-memory snapshot of the TrainingRuntime into the TrainJob status, the API Group, Version, and Kind (GVK) metadata was stripped, causing subsequent syncs to lose track of the runtime schema.",
    diagnosticCommand: "kubectl describe trainjob <job-name> -n kubeflow"
  },
  paragraphs: [
    <p key="1">
      <strong>Kubeflow Trainer v2 (`kubeflow/trainer`)</strong> is the official next-generation cloud-native AI platform, unifying distributed AI training and fine-tuning across all frameworks.
    </p>,
    <p key="2">
      Core architectural pillars of Trainer v2:
    </p>,
    <ul key="3" className="list-disc pl-5 text-[15px] text-text-secondary leading-[1.8] space-y-2 mb-8">
      <li><strong>`TrainJob` CRD:</strong> A high-level declarative specification representing the ML workload (dataset source, model destination, hyperparameters, and resources).</li>
      <li><strong>`TrainingRuntime` & `ClusterTrainingRuntime`:</strong> Declarative templates encapsulating container images, MPI/Torchrun launcher arguments, and pod structures.</li>
      <li><strong>Cloud-Native AI Integrations:</strong> Delegates low-level pod group management to Kubernetes SIG projects:
        <br />- <strong>JobSet:</strong> Manages groups of batched Kubernetes Jobs.
        <br />- <strong>LeaderWorkerSet (LWS):</strong> Manages 1 Leader + $N$ replicated Workers with shared lifecycles.
        <br />- <strong>Kueue:</strong> Manages GPU queueing and gang scheduling.
      </li>
    </ul>
  ],
  basicExample: `apiVersion: train.kubeflow.org/v2
kind: TrainJob
metadata:
  name: gemma-2b-finetune
  namespace: kubeflow
spec:
  # Reference reusable cluster runtime
  runtimeRef:
    name: torchtune-runtime
  dataset:
    storageUri: "hf://tatsu-lab/alpaca"
  model:
    storageUri: "hf://google/gemma-2b"
  trainer:
    numNodes: 2
    resourcesPerNode:
      nvidia.com/gpu: "2"
      cpu: "8"
      memory: "32Gi"`,
  advancedTitle: "Inside TrainJob Status Reconciliation",
  advancedParagraphs: [
    <p key="1">
      How does the Kubeflow Trainer v2 controller track distributed training progress and metrics?
    </p>,
    <p key="2">
      By observing LeaderWorkerSet / JobSet pod conditions and propagating training loss, validation accuracy, and pod states directly into <code>TrainJob.status</code>:
    </p>
  ],
  advancedExample: `# Inspecting a running TrainJob status:
kubectl get trainjob gemma-2b-finetune -n kubeflow -o yaml

# Status fields populated by Trainer v2 controller:
# status:
#   conditions:
#   - type: Created
#     status: "True"
#   - type: Running
#     status: "True"
#     lastTransitionTime: "2026-08-24T01:00:00Z"
#   jobsStatus:
#     active: 2
#     succeeded: 0
#     failed: 0`,
  spotTheBug: {
    code: `apiVersion: train.kubeflow.org/v2
kind: TrainJob
metadata:
  name: broken-trainjob
spec:
  # Using legacy V1 field names:
  pytorchReplicaSpecs: # <-- SPOT THE V1 LEGACY MIGRATION BUG!
    Master:
      replicas: 1`,
    explanation: "Legacy Training Operator V1 Syntax: In Kubeflow Trainer v2, legacy operator syntax (like 'pytorchReplicaSpecs', 'tfReplicaSpecs') is deprecated and replaced by the unified 'trainer' and 'runtimeRef' specification. Applying V1 fields to Trainer v2 CRDs will fail schema validation."
  },
  quiz: {
    title: "Instant Diagnostic Check: Kubeflow Trainer v2",
    questions: [
      {
        question: "What is the primary advantage of Kubeflow Trainer v2 over legacy operators (PyTorchJob, TFJob, MPIJob)?",
        options: [
          "It only works on Apple Mac laptops.",
          "It unifies all training frameworks under a single TrainJob CRD and declarative TrainingRuntime templates, eliminating fragmented codebases and integrating with JobSet and Kueue.",
          "It removes all GPUs.",
          "It converts Python to JavaScript."
        ],
        correctAnswerIndex: 1,
        explanation: "Trainer v2 replaces disparate legacy operators with a unified architecture powered by the TrainJob CRD and reusable runtime plugins."
      },
      {
        question: "Which Kubernetes SIG sub-project does Kubeflow Trainer v2 leverage to manage 1 Leader + N Replicated Workers?",
        options: [
          "LeaderWorkerSet (LWS)",
          "Docker Compose",
          "Helm Tiller",
          "Kube-DNS"
        ],
        correctAnswerIndex: 0,
        explanation: "Kubernetes LeaderWorkerSet (LWS) manages distributed AI worker groups with 1 dedicated leader and replicated worker pods."
      },
      {
        question: "What happens when a TrainJob references a 'ClusterTrainingRuntime'?",
        options: [
          "It reboots the physical nodes.",
          "The controller interpolates the TrainJob parameters (dataset, trainer args, resources) into the cluster-wide reusable template.",
          "The cluster creates a new AWS account.",
          "It deletes the namespace."
        ],
        correctAnswerIndex: 1,
        explanation: "ClusterTrainingRuntimes act as declarative blueprint templates; the controller combines the user's TrainJob spec with the runtime template to build the underlying pods."
      }
    ]
  }
};
