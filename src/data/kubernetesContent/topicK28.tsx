import React from 'react';

export const topicK28Content = {
  description: "Mastering the Kubeflow Python SDK (kubeflow/sdk): TrainerClient, CustomTrainer, BuiltinTrainer, LocalProcessBackend vs KubernetesBackend, and multi-component client APIs.",
  feynmanAnalogy: {
    title: "The Universal Remote Control & The Flight Simulator",
    text: "Writing raw Kubernetes YAML is like rewiring the circuit board of your TV every time you want to change the channel. The Kubeflow Python SDK is the Sleek Universal Remote Control: you call 'client.train()' in pure Python. It also includes a built-in Flight Simulator (LocalProcessBackend): you can test and run your distributed training code on your laptop as local Python subprocesses without ever touching a real Kubernetes cluster!"
  },
  crashLab: {
    title: "The TorchTune Enum AttributeError Bug (Issue #741)",
    symptom: "Passing a string to loss or dataset source in TorchTune fine-tuning crashes with 'AttributeError: 'str' object has no attribute 'value'' instead of a clean ValueError.",
    rootCause: "The SDK's argument builder in 'utils.py' attempted to access '.value' on non-enum objects without checking 'isinstance(dtype, types.DataType)'.",
    diagnosticCommand: "pytest kubeflow/trainer/backends/kubernetes/utils_test.py"
  },
  paragraphs: [
    <p key="1">
      The <strong>Kubeflow Python SDK (`kubeflow/sdk`)</strong> provides a unified, Pythonic API for AI practitioners to interact with all Kubeflow subsystems without writing YAML.
    </p>,
    <p key="2">
      Core components of the SDK:
    </p>,
    <ul key="3" className="list-disc pl-5 text-[15px] text-text-secondary leading-[1.8] space-y-2 mb-8">
      <li><strong>`TrainerClient`:</strong> Submits and monitors distributed training jobs (<code>CustomTrainer</code> for custom Python functions, <code>BuiltinTrainer</code> for Hugging Face / TorchTune recipes).</li>
      <li><strong>`LocalProcessBackend`:</strong> Runs jobs instantly as local Python subprocesses on your laptop for rapid iteration and unit testing.</li>
      <li><strong>`ContainerBackend`:</strong> Runs jobs locally inside isolated Docker or Podman containers.</li>
      <li><strong>`KubernetesBackend` (Default):</strong> Translates Python job templates into Kubernetes Custom Resources (<code>TrainJob</code>) and manages cluster reconciliation.</li>
      <li><strong>Multi-Subsystem Clients:</strong> Includes <code>OptimizerClient</code> (Katib HPO), <code>SparkClient</code> (Spark Connect), <code>ModelRegistryClient</code> (Model Registry), and <code>PipelinesClient</code> (KFP).</li>
    </ul>
  ],
  basicExample: `from kubeflow.trainer import TrainerClient, CustomTrainer, TrainJobTemplate

# 1. Define a distributed PyTorch training function
def train_fn(learning_rate: str, epochs: str):
    import torch
    import torch.distributed as dist
    print(f"Training with lr={learning_rate}, epochs={epochs}")

# 2. Build declarative template in pure Python
template = TrainJobTemplate(
    runtime="torch-distributed",
    trainer=CustomTrainer(
        func=train_fn,
        func_args={"learning_rate": "0.001", "epochs": "5"},
        num_nodes=2,
        resources_per_node={"cpu": 2, "memory": "4Gi"},
    ),
)

# 3. Submit and wait for completion
client = TrainerClient()
job_id = client.train(**template)
client.wait_for_job_status(job_id)
print(client.get_job_logs(name=job_id))`,
  advancedTitle: "Local Backend Prototyping without Kubernetes",
  advancedParagraphs: [
    <p key="1">
      You don't need a Kubernetes cluster to develop and debug Kubeflow training code!
    </p>,
    <p key="2">
      By configuring <code>LocalProcessBackendConfig</code> or <code>ContainerBackendConfig</code>, the SDK runs your training code locally:
    </p>
  ],
  advancedExample: `from kubeflow.trainer import TrainerClient, ContainerBackendConfig, CustomTrainer

# Switch execution to local Docker container backend:
client = TrainerClient(backend_config=ContainerBackendConfig())

# Executes locally in isolated Docker container!
job_id = client.train(trainer=CustomTrainer(func=train_fn))
print(f"Local container job completed: {job_id}")`,
  spotTheBug: {
    code: `from kubeflow.trainer import TrainerClient, CustomTrainer

# Passing an un-serializable lambda function:
client = TrainerClient()
client.train(trainer=CustomTrainer(
    func=lambda x: x * 2 # <-- SPOT THE UN-SERIALIZABLE LAMBDA BUG!
))`,
    explanation: "Un-serializable Lambda Function: CustomTrainer inspects the function source code using Python's 'inspect.getsource()'. Anonymous lambda functions or dynamically generated closures cannot be serialized and inspected, raising an error during template compilation."
  },
  quiz: {
    title: "Instant Diagnostic Check: Kubeflow Python SDK",
    questions: [
      {
        question: "Which Kubeflow SDK backend allows you to run distributed training code locally as Python subprocesses without requiring Docker or a Kubernetes cluster?",
        options: [
          "KubernetesBackend",
          "LocalProcessBackend",
          "CloudBackend",
          "VirtualBoxBackend"
        ],
        correctAnswerIndex: 1,
        explanation: "LocalProcessBackend spawns local Python subprocesses directly on your machine, enabling rapid testing and debugging without any container runtime or cluster."
      },
      {
        question: "What is the difference between CustomTrainer and BuiltinTrainer in the Kubeflow SDK?",
        options: [
          "CustomTrainer is for user-defined Python functions/scripts; BuiltinTrainer uses pre-packaged LLM fine-tuning recipes (like TorchTune or Hugging Face).",
          "CustomTrainer is for Windows; BuiltinTrainer is for Linux.",
          "CustomTrainer costs money; BuiltinTrainer is free.",
          "There is no difference."
        ],
        correctAnswerIndex: 0,
        explanation: "CustomTrainer wraps arbitrary user Python training functions, while BuiltinTrainer configures standardized fine-tuning runtimes (e.g. torchtune, llama-factory)."
      },
      {
        question: "How does TrainerClient interact with Kubernetes by default?",
        options: [
          "By sending SSH commands to each node.",
          "By translating the Python TrainJobTemplate into a Kubernetes TrainJob CRD manifest and submitting it via the Kubernetes API client.",
          "By compiling Python to C++.",
          "By sending emails to cluster admins."
        ],
        correctAnswerIndex: 1,
        explanation: "The default KubernetesBackend uses the official Kubernetes Python client to construct and apply train.kubeflow.org/v2 TrainJob Custom Resources."
      }
    ]
  }
};
