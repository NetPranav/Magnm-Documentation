import React from 'react';

export const topicK15Content = {
  description: "Why distributed multi-node AI model training (PyTorch DDP, DeepSpeed, MPI) strictly requires Headless Services (clusterIP: None) for direct peer-to-peer rendezvous.",
  feynmanAnalogy: {
    title: "The Round-Robin Switchboard vs Direct Personal Mobile Lines",
    text: "A normal Kubernetes Service is a Corporate Call Center: when you dial the number, the switchboard randomly assigns you to whatever operator answers first (Round-Robin VIP). But in distributed PyTorch training, Rank 1 does not want a random worker; Rank 1 needs to talk specifically and directly to Rank 0 (Master) for gradient synchronization. A Headless Service (clusterIP: None) dismantles the switchboard and publishes everyone's direct personal mobile numbers in the phonebook, allowing direct point-to-point peer communication."
  },
  crashLab: {
    title: "The PyTorch Master Address Rendezvous Deadlock",
    symptom: "A 4-node distributed PyTorch training job starts, but all workers hang forever at epoch 0 with log: 'torch.distributed: Waiting for Master at torch-worker-0:29500...'.",
    rootCause: "A standard ClusterIP Service was used instead of a Headless Service. When workers queried 'torch-worker-0', the VIP round-robined the connection to Rank 2 instead of Rank 0, preventing the rendezvous handshake.",
    diagnosticCommand: "dig +search torch-training-headless"
  },
  paragraphs: [
    <p key="1">
      Distributed machine learning (such as PyTorch DistributedDataParallel, Hugging Face Accelerate, or DeepSpeed) relies on <strong>All-Reduce Ring Algorithms</strong> where every GPU communicates directly with its peer GPUs across physical nodes.
    </p>,
    <p key="2">
      Why does a standard Service break distributed training?
    </p>,
    <ul key="3" className="list-disc pl-5 text-[15px] text-text-secondary leading-[1.8] space-y-2 mb-8">
      <li><strong>Standard Services load balance randomly:</strong> When Rank 3 attempts to establish a TCP stream with Rank 0 on port 29500, a standard ClusterIP VIP intercepts the packet and might route it to Rank 1 or Rank 2.</li>
      <li><strong>Headless Services (`clusterIP: None`):</strong> Tell CoreDNS to bypass the virtual IP entirely. Instead of returning 1 virtual IP, CoreDNS returns the <strong>direct individual IP addresses of all underlying Pods</strong>:
        <br />- <code>torch-job-worker-0.torch-headless &rarr; 10.244.1.14</code>
        <br />- <code>torch-job-worker-1.torch-headless &rarr; 10.244.2.88</code>
      </li>
    </ul>
  ],
  basicExample: `apiVersion: v1
kind: Service
metadata:
  name: torch-headless-service
  namespace: kubeflow
spec:
  # The magic setting that creates a Headless Service!
  clusterIP: None
  selector:
    job-name: distributed-llama3-train
  ports:
  - name: c10d-rendezvous
    port: 29500
    targetPort: 29500`,
  advancedTitle: "How Kubeflow Trainer v2 Configures Distributed Rendezvous",
  advancedParagraphs: [
    <p key="1">
      In <code>kubeflow/trainer</code> v2, the controller automatically injects deterministic environment variables into every distributed worker pod:
    </p>
  ],
  advancedExample: `# Automatic environment variables injected by Kubeflow Trainer v2:
MASTER_ADDR="my-trainjob-master-0.my-trainjob-headless.kubeflow.svc.cluster.local"
MASTER_PORT="29500"
RANK="1"
WORLD_SIZE="4"
LOCAL_RANK="0"

# Inside your Python training code (PyTorch):
import torch.distributed as dist
dist.init_process_group(
    backend="nccl", # High-performance NVIDIA GPU backend
    init_method="env://" # Reads MASTER_ADDR & MASTER_PORT automatically!
)`,
  spotTheBug: {
    code: `apiVersion: v1
kind: Service
metadata:
  name: torch-service
spec:
  # Missing 'clusterIP: None' (defaults to standard ClusterIP VIP!)
  selector:
    app: torch-train
  ports:
  - port: 29500`,
    explanation: "Standard VIP used for Distributed Rendezvous: Omitting 'clusterIP: None' creates a standard virtual IP. When multi-node PyTorch workers connect to port 29500, kube-proxy load balances the connection randomly across workers instead of routing directly to the Rank 0 master, causing the PyTorch process group initialization to hang forever."
  },
  quiz: {
    title: "Instant Diagnostic Check: Headless Services",
    questions: [
      {
        question: "What configuration makes a Kubernetes Service 'Headless'?",
        options: [
          "Setting 'type: NodePort'",
          "Setting 'spec.clusterIP: None'",
          "Setting 'ports: []'",
          "Deleting the selector"
        ],
        correctAnswerIndex: 1,
        explanation: "Setting 'clusterIP: None' tells Kubernetes not to allocate a virtual IP, making the service headless and allowing CoreDNS to return individual pod A-records."
      },
      {
        question: "Why do multi-node PyTorch and MPI training jobs strictly require Headless Services?",
        options: [
          "To reduce CPU clock speeds.",
          "Because distributed training requires direct, point-to-point peer socket communication with specific ranks (e.g. Rank 0 for rendezvous) without random load balancing.",
          "Because standard services do not support GPU drivers.",
          "To block external internet access."
        ],
        correctAnswerIndex: 1,
        explanation: "Distributed training algorithms like NCCL All-Reduce require direct peer-to-peer connections between specific ranks; a load-balancing virtual IP breaks this rank-specific rendezvous."
      },
      {
        question: "When querying a Headless Service with multiple running Pods in CoreDNS, what does DNS return?",
        options: [
          "A single virtual IP address.",
          "A list of A-records containing the direct IP addresses of all ready backend Pods.",
          "An HTTP 404 error.",
          "The master node's IP."
        ],
        correctAnswerIndex: 1,
        explanation: "CoreDNS returns multiple A-records with the direct, individual IP address of every healthy pod selected by the headless service."
      }
    ]
  }
};
