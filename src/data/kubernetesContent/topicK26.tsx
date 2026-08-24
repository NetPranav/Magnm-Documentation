import React from 'react';

export const topicK26Content = {
  description: "Declarative runtime blueprints: TrainingRuntime vs ClusterTrainingRuntime, template interpolation, and runtime plugins (Torchrun, Hugging Face, MPI, JAX).",
  feynmanAnalogy: {
    title: "The Industrial Mold & Custom Pouring",
    text: "Think of a TrainingRuntime like an Industrial Steel Mold: Platform engineers craft the mold once (specifying the exact CUDA drivers, PyTorch packages, NCCL flags, and port mappings). Data scientists don't need to know how the mold was welded—they just pour their custom plastic (model weights and dataset URL) into the mold via a TrainJob. The factory pops out a perfectly configured distributed training pod cluster every time."
  },
  crashLab: {
    title: "The Missing Port Name Dropping Bug (Issue #3925)",
    symptom: "A custom runtime declares a containerPort for Prometheus metrics, but the running worker pod is missing the port entirely.",
    rootCause: "In 'apply.UpsertPort', the runtime controller dropped container ports declared in the runtime template when the port object was missing an explicit 'name' string.",
    diagnosticCommand: "kubectl describe clusterversion && kubectl get trainingruntimes -A"
  },
  paragraphs: [
    <p key="1">
      In enterprise AI platforms, ML engineers should not have to write 200 lines of raw Kubernetes Pod specifications, volume mounts, and distributed environment variables for every training run.
    </p>,
    <p key="2">
      Kubernetes and Kubeflow solve this with <strong>TrainingRuntime Templates</strong>:
    </p>,
    <ul key="3" className="list-disc pl-5 text-[15px] text-text-secondary leading-[1.8] space-y-2 mb-8">
      <li><strong>`TrainingRuntime` (Namespace-Scoped):</strong> Custom runtime templates available within a single team's namespace.</li>
      <li><strong>`ClusterTrainingRuntime` (Cluster-Scoped):</strong> Shared blueprints available to all users across the entire organization (e.g. <code>torchrun-distributed</code>, <code>torchtune-llama3</code>, <code>jax-tpu-runtime</code>).</li>
      <li><strong>Runtime Plugins:</strong> Modular Go plugins executed during template reconciliation (e.g. Hugging Face initializer plugin, S3 sync plugin, MPI launcher plugin).</li>
    </ul>
  ],
  basicExample: `apiVersion: train.kubeflow.org/v2
kind: ClusterTrainingRuntime
metadata:
  name: torch-distributed-runtime
spec:
  template:
    spec:
      containers:
      - name: trainer
        image: pytorch/pytorch:2.2.0-cuda12.1-cudnn8-runtime
        command:
        - "torchrun"
        - "--nproc_per_node=auto"
        - "--nnodes=$(NUM_NODES)"
        - "--rdzv_id=$(JOB_NAME)"
        - "--rdzv_backend=c10d"
        - "--rdzv_endpoint=$(MASTER_ADDR):$(MASTER_PORT)"
        ports:
        - name: c10d-port
          containerPort: 29500`,
  advancedTitle: "Plugin Architecture & Initializers in Trainer v2",
  advancedParagraphs: [
    <p key="1">
      How do datasets from Hugging Face or AWS S3 automatically get downloaded before your training code runs?
    </p>,
    <p key="2">
      Through <strong>Initializer Plugins</strong>. The Trainer v2 controller detects <code>spec.dataset.storageUri: "hf://..."</code> and automatically injects an optimized Hugging Face initializer initContainer into the runtime template:
    </p>
  ],
  advancedExample: `# Listing available cluster runtimes:
kubectl get clustertrainingruntimes

# Output:
# NAME                         FRAMEWORK   READY   AGE
# torch-distributed-runtime    PyTorch     True    25d
# torchtune-gemma-runtime      TorchTune   True    12d
# deepspeed-megatron-runtime   DeepSpeed   True    18d
# mpi-hpc-runtime              MPI         True    30d`,
  spotTheBug: {
    code: `apiVersion: train.kubeflow.org/v2
kind: TrainJob
metadata:
  name: test-job
spec:
  runtimeRef:
    name: non-existent-runtime # <-- SPOT THE MISSING RUNTIME REF BUG!`,
    explanation: "Invalid Runtime Reference: If the referenced TrainingRuntime or ClusterTrainingRuntime does not exist in the cluster, the TrainJob controller will fail reconciliation with 'RuntimeNotFound', leaving the TrainJob in a non-starting status."
  },
  quiz: {
    title: "Instant Diagnostic Check: TrainingRuntimes",
    questions: [
      {
        question: "What is the difference between a TrainingRuntime and a ClusterTrainingRuntime?",
        options: [
          "TrainingRuntime is for CPUs; ClusterTrainingRuntime is for GPUs.",
          "TrainingRuntime is namespace-scoped (single tenant/team); ClusterTrainingRuntime is cluster-scoped (shared across all namespaces).",
          "There is no difference.",
          "ClusterTrainingRuntime only runs in the cloud."
        ],
        correctAnswerIndex: 1,
        explanation: "TrainingRuntime is scoped to a specific namespace, while ClusterTrainingRuntime is cluster-scoped and usable by any namespace."
      },
      {
        question: "What role do Initializer Plugins play in Kubeflow TrainingRuntimes?",
        options: [
          "They compile C++ drivers.",
          "They automatically inject initContainers to pre-download model weights or datasets (e.g. from Hugging Face or S3) before training starts.",
          "They restart physical nodes.",
          "They delete old namespaces."
        ],
        correctAnswerIndex: 1,
        explanation: "Initializer plugins parse storage URIs and inject pre-configured download containers into the pod spec automatically."
      },
      {
        question: "How do parameters like MASTER_ADDR and MASTER_PORT get populated in runtime templates?",
        options: [
          "By manual human typing on each node.",
          "The Kubeflow Trainer controller dynamically resolves the Headless Service DNS name and injects them as container environment variables during reconciliation.",
          "Through a Google search.",
          "Through SSH commands."
        ],
        correctAnswerIndex: 1,
        explanation: "The Trainer controller calculates network addresses from the headless service and rank structure, injecting them into the runtime template."
      }
    ]
  }
};
