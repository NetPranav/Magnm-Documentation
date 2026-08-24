import React from 'react';

export const topicK13Content = {
  description: "Container Network Interface (CNI) plugins: Overlay encapsulation (VXLAN/Geneve) vs Flat BGP routing (Calico, Flannel, Cilium eBPF).",
  feynmanAnalogy: {
    title: "The Postal Envelope Inside an Express Courier Box",
    text: "Imagine you want to send an internal letter from Worker Node 1 to Worker Node 2, but the building's physical routers only recognize physical office addresses. An Overlay CNI (like VXLAN) takes your internal letter (Pod Packet), slips it inside a standard postal box (Outer UDP Packet with Node IP), sends it over the physical network, and the destination node opens the box and hands the letter to Pod B. An eBPF CNI (like Cilium) is teleportation: it bypasses the postal box entirely and moves bytes directly at the Linux kernel socket level."
  },
  crashLab: {
    title: "The MTU Size Black Hole Disaster",
    symptom: "Small HTTP ping requests work perfectly between nodes, but large 50MB model weight transfers or SSL handshakes hang forever and time out.",
    rootCause: "VXLAN overlay headers add 50 bytes of encapsulation overhead. If the physical network MTU is 1500, but the CNI interface is also set to 1500 (instead of 1450), large packets cannot be fragmented and get silently dropped by routers ('Packet Too Big').",
    diagnosticCommand: "ping -M do -s 1472 <target-pod-ip> && ip link show"
  },
  paragraphs: [
    <p key="1">
      Kubernetes does not implement networking itself; it defines the <strong>Container Network Interface (CNI)</strong> specification. A CNI plugin is a binary invoked by Kubelet whenever a Pod is created or deleted.
    </p>,
    <p key="2">
      Production Kubernetes clusters use one of three networking architectures:
    </p>,
    <ul key="3" className="list-disc pl-5 text-[15px] text-text-secondary leading-[1.8] space-y-2 mb-8">
      <li><strong>1. Overlay Networks (Flannel VXLAN, Calico VXLAN):</strong> Encapsulates inner Pod traffic inside UDP packets on port 4789. Works on any underlying network/cloud, but introduces a small CPU and MTU overhead.</li>
      <li><strong>2. Direct BGP Routing (Calico BGP):</strong> Nodes act as BGP routers advertising Pod CIDR subnets to the physical top-of-rack switches. No encapsulation overhead, near-line-rate GPU bandwidth!</li>
      <li><strong>3. eBPF Programmable Data Plane (Cilium):</strong> Replaces iptables and routing tables entirely with kernel eBPF bytecode programs attached to network sockets and XDP hooks, delivering massive throughput and security observability.</li>
    </ul>
  ],
  basicExample: `# Inspecting CNI configuration on a worker node:
cat /etc/cni/net.d/10-flannel.conflist

# Viewing CNI network interfaces:
ip addr show flannel.1
# flannel.1: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1450 (Notice MTU reduction for VXLAN!)`,
  advancedTitle: "High-Throughput Networking for AI & NCCL Multi-GPU",
  advancedParagraphs: [
    <p key="1">
      In distributed LLM training (e.g. Llama-3 70B across 16 nodes), inter-node gradient all-reduce transfers hundreds of gigabytes per second.
    </p>,
    <p key="2">
      For these workloads, overlay encapsulation is too slow. Production AI clusters configure <strong>Cilium eBPF with Host Routing</strong> or <strong>SR-IOV / RoCE / InfiniBand CNI plugins</strong> to achieve zero-copy kernel bypass directly into NVIDIA GPU memory:
    </p>
  ],
  advancedExample: `# Verifying Cilium eBPF native routing status:
cilium status --verbose
# BPF maps allocated: 1024
# Direct Routing Mode: Native / BGP
# Encapsulation: Disabled (Direct Routing for Maximum GPU Throughput!)`,
  spotTheBug: {
    code: `# CNI Config on a 1500 MTU physical network
{
  "name": "cbr0",
  "type": "flannel",
  "delegate": {
    "isDefaultGateway": true,
    "mtu": 1500 # <-- SPOT THE OVERLAY MTU BUG!
  }
}`,
    explanation: "Overlay MTU Packet Drop: On a physical network with MTU 1500, setting a VXLAN overlay MTU to 1500 causes encapsulated packets (1500 + 50 byte VXLAN header = 1550) to exceed the physical link MTU, causing silent packet drops during large gradient transfers."
  },
  quiz: {
    title: "Instant Diagnostic Check: CNI Plugins",
    questions: [
      {
        question: "What is the purpose of the Container Network Interface (CNI) in Kubernetes?",
        options: [
          "To format the hard drive on nodes.",
          "To configure network interfaces, assign IP addresses, and set up routes whenever a Pod is created or deleted.",
          "To compile Go controllers.",
          "To manage user authentication."
        ],
        correctAnswerIndex: 1,
        explanation: "CNI is the standardized plugin specification that Kubelet calls to set up virtual ethernet devices, IP addresses, and routing tables for newly created Pods."
      },
      {
        question: "Why does a VXLAN overlay network require a smaller MTU (e.g. 1450 vs 1500)?",
        options: [
          "To save disk space.",
          "To leave room for the 50-byte VXLAN outer UDP encapsulation header without exceeding the physical network MTU limit.",
          "Because Linux kernels cannot process 1500 bytes.",
          "To reduce CPU clock speeds."
        ],
        correctAnswerIndex: 1,
        explanation: "Overlay networks encapsulate the original packet inside an outer UDP packet. The MTU must be reduced to accommodate this extra header (typically 50 bytes) to prevent physical packet drops."
      },
      {
        question: "Which modern CNI plugin uses Linux kernel eBPF programs to bypass iptables for high-performance container routing?",
        options: [
          "Cilium",
          "Docker Bridge",
          "Loopback",
          "Host-local"
        ],
        correctAnswerIndex: 0,
        explanation: "Cilium replaces traditional iptables routing with high-performance eBPF programs running directly inside the Linux kernel data path."
      }
    ]
  }
};
