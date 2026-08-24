import React from 'react';

export const topicK03Content = {
  description: "The 3-Node Cluster Architecture: Master Control Plane + 2 Worker Nodes, network topography, and the physics of quorum.",
  feynmanAnalogy: {
    title: "The 3-Star Michelin Kitchen",
    text: "Think of a 3-Node Kubernetes cluster like a high-end restaurant: Node 1 is the Head Chef's Command Office (Master Control Plane)—they never cook the food directly, but they track every ticket, assign orders, and monitor timing. Node 2 is the Prep & Sauté Station (Worker 1 CPU/Data), handling fast data preprocessing and ETL. Node 3 is the Heavy Roaster & Grill Station (Worker 2 GPU/Training), equipped with dedicated high-heat ovens (NVIDIA GPUs) for multi-hour roasting."
  },
  crashLab: {
    title: "The Quorum Paradox: 3 Nodes vs 2 Nodes",
    symptom: "In a 2-node control plane setup, a network split causes the cluster to freeze and reject all state updates.",
    rootCause: "Raft consensus requires a strict majority (N/2 + 1) for etcd write quorum. In a 2-node setup, quorum is 2/2 = 100%. Losing 1 node loses quorum completely. A 3-node setup requires quorum of (3/2 + 1) = 2, surviving any single node failure.",
    diagnosticCommand: "etcdctl endpoint status --write-out=table"
  },
  paragraphs: [
    <p key="1">
      Why is a <strong>3-Node Architecture</strong> the golden baseline for cloud-native distributed computing? Because it represents the minimal viable topology that separates <strong>Control Plane Orchestration</strong> from <strong>Data Plane Compute</strong> while demonstrating multi-node distributed physics.
    </p>,
    <p key="2">
      In our 3-node AI cluster topology:
    </p>,
    <ul key="3" className="list-disc pl-5 text-[15px] text-text-secondary leading-[1.8] space-y-2 mb-8">
      <li><strong>Node 1 (Control Plane / Master):</strong> Runs the brains of the cluster: <code>kube-apiserver</code>, <code>etcd</code>, <code>kube-scheduler</code>, and <code>kube-controller-manager</code>. By default, it has a <code>NoSchedule</code> taint to prevent user workloads from hogging CPU needed for cluster coordination.</li>
      <li><strong>Node 2 (Worker 1 - General Compute & Storage):</strong> Runs data ingestion, Spark preprocessing, Model Registry, and Kubeflow MCP Server pods.</li>
      <li><strong>Node 3 (Worker 2 - AI Accelerated Worker):</strong> Equipped with GPU accelerators (e.g. NVIDIA A100 / H100) and high-speed RDMA networking, reserved for <code>TrainJob</code> workers.</li>
    </ul>
  ],
  basicExample: `# Inspecting our 3-node cluster topology
kubectl get nodes -o wide

# Output:
# NAME           STATUS   ROLES           AGE   VERSION   INTERNAL-IP
# k8s-master-0   Ready    control-plane   30d   v1.29.2   192.168.1.10
# k8s-worker-1   Ready    worker          30d   v1.29.2   192.168.1.11
# k8s-worker-2   Ready    worker,gpu      30d   v1.29.2   192.168.1.12`,
  advancedTitle: "Node Taints, Tolerations & GPU Affinity",
  advancedParagraphs: [
    <p key="1">
      How do we make sure a lightweight web server or log collector doesn't accidentally land on our expensive GPU node (Worker 2), while ensuring large PyTorch training jobs go exactly there?
    </p>,
    <p key="2">
      Kubernetes provides <strong>Taints</strong> (applied to Nodes to repel pods) and <strong>Tolerations</strong> (applied to Pods to allow scheduling):
    </p>
  ],
  advancedExample: `# 1. Taint Worker 2 so only GPU workloads can land on it:
kubectl taint nodes k8s-worker-2 nvidia.com/gpu=present:NoSchedule

# 2. In your Kubeflow TrainJob specification:
apiVersion: train.kubeflow.org/v2
kind: TrainJob
spec:
  trainer:
    template:
      spec:
        # Toleration allows the training pod to land on the tainted GPU node
        tolerations:
        - key: "nvidia.com/gpu"
          operator: "Equal"
          value: "present"
          effect: "NoSchedule"
        # NodeSelector pins it specifically to worker-2
        nodeSelector:
          accelerator: "nvidia-a100"`,
  spotTheBug: {
    code: `apiVersion: v1
kind: Pod
metadata:
  name: dist-trainer-rank-0
spec:
  nodeSelector:
    accelerator: "nvidia-gpu"
  containers:
  - name: torch-worker
    image: kubeflow/trainer:v2
    # Node k8s-worker-2 has taint: 'nvidia.com/gpu=true:NoSchedule'
    # BUT this pod has NO tolerations defined! <-- SPOT THE BUG!`,
    explanation: "Pending Pod Deadlock: Even though 'nodeSelector' matches the GPU node, the node has a 'NoSchedule' taint. Without a matching 'tolerations' block in the pod spec, the kube-scheduler will refuse to place the Pod, leaving it stuck forever in 'Pending' status with error '0/3 nodes are available: 1 node(s) had untolerated taint'."
  },
  quiz: {
    title: "Instant Diagnostic Check: 3-Node Architecture",
    questions: [
      {
        question: "Why does the Master / Control Plane node typically have a 'NoSchedule' taint applied by default?",
        options: [
          "To prevent user workloads from consuming memory/CPU needed by the critical control plane (apiserver, etcd, scheduler).",
          "Because the master node does not have a network card.",
          "Because containers cannot run on Linux control planes.",
          "To prevent SSH access."
        ],
        correctAnswerIndex: 0,
        explanation: "Tainting the control plane with 'node-role.kubernetes.io/control-plane:NoSchedule' protects core infrastructure components from being starved of CPU/RAM by user-submitted container jobs."
      },
      {
        question: "In an etcd cluster of 3 nodes, how many nodes can fail simultaneously while maintaining write quorum?",
        options: [
          "0 nodes (all must be online)",
          "1 node (quorum is 2 out of 3)",
          "2 nodes",
          "3 nodes"
        ],
        correctAnswerIndex: 1,
        explanation: "Raft consensus requires (N/2 + 1) nodes to agree. For N=3, quorum is floor(3/2)+1 = 2. Therefore, exactly 1 node can fail without losing quorum."
      },
      {
        question: "If a training pod is stuck in 'Pending' with '0/3 nodes available: 1 had untolerated taint, 1 had insufficient memory, 1 was control-plane', what is the issue?",
        options: [
          "The Docker image does not exist.",
          "The pod lacks the toleration required to schedule onto the tainted compute/GPU node.",
          "The pod's Python code has an unhandled exception.",
          "The etcd database is corrupted."
        ],
        correctAnswerIndex: 1,
        explanation: "The scheduler output explicitly states that the candidate worker node was rejected due to an untolerated taint. Adding the appropriate toleration to the Pod spec resolves the issue."
      }
    ]
  }
};
