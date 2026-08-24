import React from 'react';

export const topicK12Content = {
  description: "The foundational laws of cluster networking: Flat IP routing, container-to-container communication, and why NAT is forbidden inside the cluster.",
  feynmanAnalogy: {
    title: "The Universal Intercom & Direct Postal Code",
    text: "In traditional networking, containers hide behind a host's port (like port mapping 8080:80 in Docker). Kubernetes abolishes this completely. The Kubernetes Networking Axiom says: Every single Pod gets its own real, unique IP address (like a direct personal phone number). Any Pod on any node can call any other Pod on any other node directly without translation, port mapping, or NAT."
  },
  crashLab: {
    title: "The Docker Port-Mapping Trap in Distributed PyTorch",
    symptom: "A 2-node PyTorch training job fails with 'NCCL error: unhandled system error / connection refused on port 29500'.",
    rootCause: "A developer used Docker-style port mappings (hostPort: 29500) instead of relying on native Pod IPs. Two training workers landed on the same node, causing port conflict on the host interface.",
    diagnosticCommand: "kubectl get pods -o wide -n kubeflow"
  },
  paragraphs: [
    <p key="1">
      To understand Kubernetes networking, you only need to memorize <strong>The 4 Fundamental Axioms</strong> defined in the official Kubernetes design specification:
    </p>,
    <ul key="2" className="list-disc pl-5 text-[15px] text-text-secondary leading-[1.8] space-y-2 mb-8">
      <li><strong>Axiom 1:</strong> All Pods can communicate with all other Pods on all nodes <em>without Network Address Translation (NAT)</em>.</li>
      <li><strong>Axiom 2:</strong> All Node agents (like <code>kubelet</code>) can communicate with all Pods on that same node.</li>
      <li><strong>Axiom 3:</strong> The IP that a Pod sees as its own IP is the <em>exact same IP</em> that every other Pod sees it as.</li>
      <li><strong>Axiom 4:</strong> Containers inside the same Pod share the same network namespace and communicate via <code>localhost</code>.</li>
    </ul>,
    <p key="3">
      This flat, un-NAT'd IP space is what makes distributed AI training possible: PyTorch Rank 1 simply connects to <code>http://10.244.1.45:29500</code> without caring which physical server or cloud rack Rank 0 is running on.
    </p>
  ],
  basicExample: `# Proving Axiom 3:
# On Worker Node 1: Pod A has IP 10.244.1.15
# On Worker Node 2: Pod B has IP 10.244.2.80

# Inside Pod A:
ip addr show eth0
# inet 10.244.1.15/24

# Pod A can ping Pod B directly across physical machines without NAT:
ping 10.244.2.80
# 64 bytes from 10.244.2.80: icmp_seq=1 ttl=64 time=0.42 ms`,
  advancedTitle: "Virtual Ethernet Pairs (veth) and Linux Bridges",
  advancedParagraphs: [
    <p key="1">
      How does a packet leave a container's isolated network namespace and reach the physical wire?
    </p>,
    <p key="2">
      Through a <strong>Virtual Ethernet Pair (veth pair)</strong>—the Linux equivalent of a virtual patch cable. One end of the cable sits inside the container namespace as <code>eth0</code>, and the other end (<code>vethXXXX</code>) sits in the root node namespace attached to a bridge (<code>cbr0</code>) or routed directly via CNI eBPF/iptables:
    </p>
  ],
  advancedExample: `# Tracing the virtual ethernet cable on a worker node:
ip link show | grep veth
# 14: veth8a1b2c@if3: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 master cbr0

# Inspecting the node routing table for Pod CIDRs:
ip route
# 10.244.1.0/24 dev cbr0 proto kernel scope link src 10.244.1.1 (Local Pods)
# 10.244.2.0/24 via 192.168.1.12 dev eth0 (Route to Worker 2 Pods!)`,
  spotTheBug: {
    code: `apiVersion: v1
kind: Pod
metadata:
  name: hardcoded-worker
spec:
  containers:
  - name: torch
    image: pytorch/pytorch
    command: ["torchrun", "--master-addr", "192.168.1.10"] # <-- SPOT THE HARDCODED HOST IP BUG!`,
    explanation: "Hardcoding Node IP instead of Pod IP/Service DNS: In Kubernetes, Pods are ephemeral and receive dynamic Pod IPs. Hardcoding the physical node IP (192.168.1.10) bypasses Kubernetes networking, breaks when pods reschedule to different nodes, and causes port conflicts on multi-tenant nodes."
  },
  quiz: {
    title: "Instant Diagnostic Check: Networking Axioms",
    questions: [
      {
        question: "What is the primary rule of the Kubernetes Pod-to-Pod network model?",
        options: [
          "All Pods must share the IP address of their physical host node.",
          "Every Pod gets a unique IP address and can communicate with every other Pod across all nodes without NAT.",
          "Pods can only communicate if they are on the same physical machine.",
          "Pods communicate strictly via encrypted SSH tunnels."
        ],
        correctAnswerIndex: 1,
        explanation: "The core axiom requires a flat, non-NAT network where every pod has a unique IP and can talk directly to any other pod across the cluster."
      },
      {
        question: "How do two containers in the same Pod communicate?",
        options: [
          "Through a physical ethernet switch.",
          "Over 'localhost' because they share the same Linux Network (NET) namespace.",
          "Through the Kubernetes API Server.",
          "They cannot communicate over IP."
        ],
        correctAnswerIndex: 1,
        explanation: "Containers in a Pod share the same NET namespace, giving them identical loopback interfaces and allowing instant localhost socket communication."
      },
      {
        question: "What Linux kernel mechanism connects a container's isolated network namespace to the host network?",
        options: [
          "A Virtual Ethernet (veth) pair",
          "A SCSI disk controller",
          "A USB serial adapter",
          "A RAM disk"
        ],
        correctAnswerIndex: 0,
        explanation: "A veth pair acts like a virtual patch cable with one end plugged into the container namespace (eth0) and the other plugged into the host network bridge."
      }
    ]
  }
};
