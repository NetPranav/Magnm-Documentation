import React from 'react';

export const topicK24Content = {
  description: "Why distributed model training and LLM fine-tuning are fundamentally different from web applications: Gang scheduling, GPU topology, NVLink, and All-Reduce communication.",
  feynmanAnalogy: {
    title: "The Synchronized Rowing Team vs Independent Solitary Runners",
    text: "Web servers (Nginx/Node.js) are Independent Solitary Runners: if one runner stops for water, the others keep running; traffic simply routes around them. Distributed AI Training is a Synchronized 8-Person Rowing Team (All-Reduce ring): every single rower must pull the oar in exact millisecond lockstep. If 1 rower is missing (Gang Scheduling failure) or trips (worker node crash), the entire boat capsizes and all momentum is lost."
  },
  crashLab: {
    title: "The NCCL Ring All-Reduce Deadlock",
    symptom: "A 4-node PyTorch training job starts, GPU utilization spikes to 100% for 10 seconds, then drops to 0% and hangs indefinitely without throwing an error.",
    rootCause: "Rank 2 dropped a network packet during the Ring All-Reduce gradient synchronization barrier. Because NCCL default timeout is 30 minutes, all other 3 ranks sit in an un-interruptible GPU spin-lock waiting for Rank 2.",
    diagnosticCommand: "export NCCL_DEBUG=INFO && export NCCL_DEBUG_SUBSYS=ALL"
  },
  paragraphs: [
    <p key="1">
      Traditional Kubernetes was designed for stateless web microservices. But scaling Large Language Models (LLMs) and deep neural networks across clusters introduces <strong>Distributed AI Physics</strong>:
    </p>,
    <ul key="2" className="list-disc pl-5 text-[15px] text-text-secondary leading-[1.8] space-y-2 mb-8">
      <li><strong>1. Gang Scheduling (All-or-Nothing):</strong> You cannot start 7 out of 8 ranks in a distributed PyTorch job. Either all 8 GPU workers are scheduled simultaneously, or zero are scheduled (preventing cluster deadlock).</li>
      <li><strong>2. High-Speed Interconnects (NVLink & RDMA):</strong> Intra-node GPUs communicate via NVLink (900 GB/s); Inter-node communication uses RoCE (RDMA over Converged Ethernet) or InfiniBand to avoid CPU kernel copy overhead.</li>
      <li><strong>3. Ring All-Reduce:</strong> Gradients calculated on individual GPUs must be averaged across all workers at the end of every forward-backward pass before weights can be updated.</li>
    </ul>
  ],
  basicExample: `# PyTorch Distributed Data Parallel (DDP) Architecture:
# Node 1: GPU 0, GPU 1 (Communicates via NVLink @ 900 GB/s)
# Node 2: GPU 2, GPU 3 (Communicates via RoCE RDMA @ 400 Gbps)

# Ring All-Reduce Flow:
# Step 1: Forward Pass (Compute Loss on local data batch)
# Step 2: Backward Pass (Compute Gradients)
# Step 3: NCCL All-Reduce Barrier (Exchange & Average Gradients)
# Step 4: Optimizer Step (Update Weights synchronously across all GPUs)`,
  advancedTitle: "GPU Topologies & NUMA Node Affinity",
  advancedParagraphs: [
    <p key="1">
      On multi-GPU nodes (like 8x NVIDIA H100 servers), passing data across the PCIe bus instead of directly through NVLink switches degrades training throughput by up to <strong>70%</strong>.
    </p>,
    <p key="2">
      Cloud-native AI schedulers use <strong>Topology-Aware Scheduling</strong> to align CPU cores, NUMA nodes, and GPU devices on the exact same PCIe root complex:
    </p>
  ],
  advancedExample: `# Checking GPU topology on a worker node:
nvidia-smi topo -m

# Output Matrix:
#        GPU0   GPU1   GPU2   GPU3   NIC0
# GPU0    X     NV12   NV12   NV12   NODE
# GPU1   NV12    X     NV12   NV12   NODE
# GPU2   NV12   NV12    X     NV12   SYS
# GPU3   NV12   NV12   NV12    X     SYS
# (NV12 = Direct NVLink connection; SYS = Slow PCIe bridge traversal)`,
  spotTheBug: {
    code: `# Submitting distributed training on standard K8s:
# Total cluster GPUs available: 4
# Job A requests: 3 GPUs (Allocated!)
# Job B requests: 3 GPUs (Allocated 1 GPU, waits for 2 more...)
# Result: NEITHER JOB CAN TRAIN! <-- SPOT THE DEADLOCK!`,
    explanation: "Resource Deadlock without Gang Scheduling: When multiple distributed jobs compete without a Gang Scheduler (like Kueue or Volcano), Job A grabs 3 GPUs (needs 4) and Job B grabs 1 GPU (needs 3). Neither job has enough GPUs to start, resulting in an indefinite cluster freeze where 100% of GPUs sit idle."
  },
  quiz: {
    title: "Instant Diagnostic Check: Distributed AI Physics",
    questions: [
      {
        question: "What is 'Gang Scheduling' in distributed machine learning?",
        options: [
          "Running scripts on multiple threads.",
          "An all-or-nothing scheduling policy guaranteeing that either ALL required worker pods for a distributed job are scheduled simultaneously, or NONE are scheduled.",
          "A method for deleting old images.",
          "A tool for creating SSH keys."
        ],
        correctAnswerIndex: 1,
        explanation: "Gang Scheduling prevents partial-allocation deadlocks by ensuring all ranks of a distributed training job are allocated together before execution begins."
      },
      {
        question: "Why do multi-node deep learning jobs experience severe performance drops without RDMA or InfiniBand?",
        options: [
          "Because standard TCP/IP networking introduces high CPU overhead and latency during inter-node Ring All-Reduce gradient synchronization.",
          "Because Python only works over fiber optic cables.",
          "Because GPUs cannot read memory.",
          "Because hard drives become full."
        ],
        correctAnswerIndex: 0,
        explanation: "Frequent gradient synchronization across nodes generates massive network traffic; standard TCP/IP kernel copies create bottlenecks that leave GPUs starving for data."
      },
      {
        question: "What does the NCCL (NVIDIA Collective Communications Library) All-Reduce operation do?",
        options: [
          "It compresses images into JPEG format.",
          "It averages the weight gradients computed across all distributed GPUs and broadcasts the synchronized result back to every worker.",
          "It turns off the cluster power.",
          "It formats the hard drive."
        ],
        correctAnswerIndex: 1,
        explanation: "All-Reduce is the fundamental communication primitive in distributed data-parallel training that calculates the sum/average of gradients across all GPUs."
      }
    ]
  }
};
