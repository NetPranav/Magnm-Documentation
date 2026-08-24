import React from 'react';

export const topicK17Content = {
  description: "Configuration decoupling: ConfigMaps, Secrets (base64 vs KMS encryption), immutable configs, and Pod self-inspection via Downward API.",
  feynmanAnalogy: {
    title: "The Recipe Book, The Locked Safe & The Bathroom Mirror",
    text: "Never hardcode your recipe inside the oven! A ConfigMap is the Recipe Book on the kitchen counter: anyone in the kitchen can read the database host or batch size. A Secret is the Locked Safe in the manager's office: it holds API keys and Hugging Face tokens in encrypted storage. The Downward API is the Bathroom Mirror: it lets the container look at itself and see its own name, namespace, and assigned IP address without needing to call the API server."
  },
  crashLab: {
    title: "The Silent Stale Config Disaster (Environment Variables vs Mounted Volumes)",
    symptom: "You update a ConfigMap with new learning rate settings, but your running model training pods keep executing with the old values.",
    rootCause: "ConfigMaps injected as 'env' variables are evaluated ONLY ONCE at container start. To support dynamic hot-reloading without restarting pods, ConfigMaps must be mounted as 'volumes', which Kubelet automatically updates via atomic symlinks within ~60 seconds.",
    diagnosticCommand: "kubectl get configmap <cm-name> -o yaml && kubectl exec <pod-name> -- env"
  },
  paragraphs: [
    <p key="1">
      Twelve-Factor App methodology mandates strict separation of <strong>configuration from application code</strong>. Kubernetes achieves this through three primitives:
    </p>,
    <ul key="2" className="list-disc pl-5 text-[15px] text-text-secondary leading-[1.8] space-y-2 mb-8">
      <li><strong>ConfigMaps:</strong> Store non-sensitive key-value pairs (hyperparameters, training scripts, nginx configs). Can be consumed as environment variables, command-line arguments, or mounted as files.</li>
      <li><strong>Secrets:</strong> Store sensitive credentials (Hugging Face tokens, AWS S3 keys, database passwords). Stored in etcd (optionally encrypted with KMS) and mounted into memory-backed <code>tmpfs</code> filesystems so secrets are never written to physical disk.</li>
      <li><strong>The Downward API:</strong> Exposes Pod metadata (e.g. <code>metadata.name</code>, <code>metadata.namespace</code>, <code>status.podIP</code>) directly to the running container as environment variables.</li>
    </ul>
  ],
  basicExample: `apiVersion: v1
kind: Pod
metadata:
  name: hf-fine-tuning-worker
spec:
  containers:
  - name: trainer
    image: kubeflow/trainer:v2
    env:
    # 1. Secret injected from Hugging Face token secret
    - name: HF_TOKEN
      valueFrom:
        secretKeyRef:
          name: hf-credentials
          key: token
    # 2. Hyperparameters from ConfigMap
    - name: BATCH_SIZE
      valueFrom:
        configMapKeyRef:
          name: training-config
          key: batch_size
    # 3. Downward API: Container knows its own Pod name!
    - name: POD_NAME
      valueFrom:
        fieldRef:
          fieldPath: metadata.name`,
  advancedTitle: "Mounting Whole Config Directories for AI Hyperparameters",
  advancedParagraphs: [
    <p key="1">
      When running complex fine-tuning (e.g. with Llama-Factory or TorchTune), hyperparameters are stored as YAML or JSON files.
    </p>,
    <p key="2">
      Mounting a ConfigMap as a volume injects the entire file cleanly into <code>/configs/torchtune.yaml</code>:
    </p>
  ],
  advancedExample: `apiVersion: v1
kind: Pod
metadata:
  name: torchtune-job
spec:
  containers:
  - name: trainer
    image: torchtune:latest
    volumeMounts:
    - name: config-volume
      mountPath: /etc/torchtune
  volumes:
  - name: config-volume
    configMap:
      name: torchtune-llama3-config # Injects /etc/torchtune/config.yaml!`,
  spotTheBug: {
    code: `apiVersion: v1
kind: Secret
metadata:
  name: s3-keys
type: Opaque
data:
  # Secret data in YAML must be base64 encoded!
  AWS_SECRET_ACCESS_KEY: "my_raw_password_123" # <-- SPOT THE UNENCODED SECRET BUG!`,
    explanation: "Unencoded Secret Data: The 'data' field in a Kubernetes Secret strictly requires base64-encoded strings (e.g. 'bXlfcmF3X3Bhc3N3b3JkXzEyMw=='). If you want to provide plaintext strings directly in YAML, you must use the 'stringData' field instead."
  },
  quiz: {
    title: "Instant Diagnostic Check: ConfigMaps & Secrets",
    questions: [
      {
        question: "What is the difference between injecting a ConfigMap as an 'env' variable vs mounting it as a 'volume'?",
        options: [
          "Environment variables update automatically without restarting; volumes never update.",
          "Environment variables are set only at container startup and do not change; mounted volume files are automatically updated by Kubelet when the ConfigMap changes.",
          "Volumes can only store images.",
          "There is no difference."
        ],
        correctAnswerIndex: 1,
        explanation: "Environment variables are immutable for the life of the process. Volume-mounted ConfigMaps are updated dynamically via symlink rotations by Kubelet."
      },
      {
        question: "How does the Downward API help distributed training applications?",
        options: [
          "It downloads weights from GitHub.",
          "It allows a container to discover its own Pod name, namespace, and Pod IP without needing permissions to query the Kubernetes API server.",
          "It slows down CPU usage.",
          "It deletes failed pods."
        ],
        correctAnswerIndex: 1,
        explanation: "The Downward API injects Pod metadata (like pod IP and pod name) directly into environment variables, allowing distributed ranks to identify themselves without API access."
      },
      {
        question: "Which field allows you to write raw, plaintext strings in a Kubernetes Secret manifest without manually running 'base64'?",
        options: [
          "data",
          "stringData",
          "plainData",
          "rawText"
        ],
        correctAnswerIndex: 1,
        explanation: "'stringData' is a write-only convenience field in Kubernetes Secrets that allows plaintext input, which the API server automatically base64-encodes before saving."
      }
    ]
  }
};
