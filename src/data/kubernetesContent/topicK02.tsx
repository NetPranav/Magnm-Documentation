import React from 'react';

export const topicK02Content = {
  description: "The Container Runtime Interface (CRI), containerd, and runc: How Kubernetes actually starts, runs, and stops containers on worker nodes.",
  feynmanAnalogy: {
    title: "The Architect, General Contractor & Bricklayer",
    text: "Think of Kubelet as the Architect who holds the master building blueprint (Pod Spec). Kubelet doesn't lay bricks itself; it calls the General Contractor (containerd) over a standardized radio protocol (CRI). The General Contractor then hires a specialized Bricklayer (runc) to quickly lay the concrete foundation, spawn the Linux process with namespaces, and hand the keys back."
  },
  crashLab: {
    title: "The Runtime Socket Disconnect (Node NotReady)",
    symptom: "A Kubernetes worker node reports status 'NotReady'. Running 'kubectl get nodes' shows ContainerRuntimeNotReady.",
    rootCause: "Kubelet cannot connect to the CRI gRPC socket (e.g. /run/containerd/containerd.sock) because the containerd service crashed or the socket path in kubelet configuration is mismatched.",
    diagnosticCommand: "systemctl status containerd && journalctl -u kubelet -n 50 --no-pager"
  },
  paragraphs: [
    <p key="1">
      When Kubernetes was first built, it talked directly to Docker. But as the ecosystem matured, Kubernetes introduced the <strong>Container Runtime Interface (CRI)</strong>—a clean, pluggable gRPC standard allowing any runtime to execute pods.
    </p>,
    <p key="2">
      Today, the standard stack across all production Kubernetes and Kubeflow clusters consists of:
    </p>,
    <ul key="3" className="list-disc pl-5 text-[15px] text-text-secondary leading-[1.8] space-y-2 mb-8">
      <li><strong>CRI (Container Runtime Interface):</strong> The gRPC API specification defining methods like <code>RunPodSandbox</code>, <code>CreateContainer</code>, <code>StartContainer</code>, and <code>StopContainer</code>.</li>
      <li><strong>High-Level Runtime (containerd / CRI-O):</strong> Manages container image pulls, unpacks layers into root filesystems, manages storage snapshotters, and supervises container lifecycles.</li>
      <li><strong>Low-Level Runtime (runc / crun):</strong> The OCI (Open Container Initiative) compliant binary that directly makes Linux kernel <code>clone()</code>, <code>unshare()</code>, and <code>pivot_root()</code> syscalls to instantiate the process.</li>
    </ul>
  ],
  basicExample: `// Conceptual CRI gRPC Call Flow
// 1. Kubelet sends gRPC request to containerd
RuntimeServiceClient.RunPodSandbox(
    PodSandboxConfig{
        Metadata: {Name: "torch-worker-0", Namespace: "kubeflow"},
        PortMappings: [{ContainerPort: 29500, HostPort: 29500}],
    }
)

// 2. containerd invokes runc to create namespaces
// 3. containerd creates container shim to monitor process
// 4. Kubelet receives sandbox ID and starts training container!`,
  advancedTitle: "The Container Shim: Why Pods Survive Runtime Restarts",
  advancedParagraphs: [
    <p key="1">
      Notice what happens when <code>containerd</code> needs to be restarted or upgraded: your running AI training jobs <strong>do not crash</strong>!
    </p>,
    <p key="2">
      This resilience is achieved through the <strong>containerd-shim</strong>. A tiny, lightweight process is spawned for every single container. The shim holds the standard input/output (stdio) file descriptors open and tracks the exit code of <code>runc</code>, keeping the container completely decoupled from the main containerd daemon.
    </p>
  ],
  advancedExample: `# Viewing the runtime process tree on a Kubernetes worker node:
# systemd (PID 1)
#   └─ containerd (PID 842)
#        └─ containerd-shim-runc-v2 (PID 3910)  <-- Holds stdio open!
#             └─ python train.py (PID 3945)     <-- Your AI workload!

# Inspecting running CRI containers via crictl CLI:
sudo crictl ps
# CONTAINER           IMAGE               CREATED             STATE               NAME
# 4a8b2f910cd12       pytorch/pytorch     10 minutes ago      Running             trainer-main`,
  spotTheBug: {
    code: `# /etc/containerd/config.toml
version = 2
[plugins]
  [plugins."io.containerd.grpc.v1.cri"]
    [plugins."io.containerd.grpc.v1.cri".containerd]
      [plugins."io.containerd.grpc.v1.cri".containerd.runtimes]
        [plugins."io.containerd.grpc.v1.cri".containerd.runtimes.runc]
          runtime_type = "io.containerd.runc.v2"
          [plugins."io.containerd.grpc.v1.cri".containerd.runtimes.runc.options]
            SystemdCgroup = false # <-- SPOT THE BUG ON K8s v1.24+!`,
    explanation: "SystemdCgroup Mismatch: On modern Linux systems where systemd is the init system, Kubernetes requires 'SystemdCgroup = true'. Setting SystemdCgroup to false causes cgroup driver conflicts between Kubelet (systemd) and containerd (cgroupfs), causing Pod creation failures and unstable resource accounting."
  },
  quiz: {
    title: "Instant Diagnostic Check: Container Runtimes",
    questions: [
      {
        question: "What is the purpose of the containerd-shim process?",
        options: [
          "It compiles Python code into native C++ binaries.",
          "It holds container stdout/stderr open and keeps the container alive even if containerd restarts.",
          "It encrypts all network traffic between Pods.",
          "It manages Kubernetes DNS resolutions."
        ],
        correctAnswerIndex: 1,
        explanation: "The containerd-shim acts as a daemonless supervisor for the container process, holding open file descriptors and capturing exit codes so runtime upgrades don't kill running workloads."
      },
      {
        question: "Which component directly invokes the Linux kernel syscalls (unshare, pivot_root) to create container namespaces?",
        options: [
          "kube-apiserver",
          "containerd",
          "runc (low-level OCI runtime)",
          "kube-scheduler"
        ],
        correctAnswerIndex: 2,
        explanation: "runc is the low-level OCI runtime responsible for the actual kernel-level container instantiation (setting up namespaces, configuring cgroups, and pivoting the root filesystem)."
      },
      {
        question: "Which protocol does Kubelet use to communicate with container runtimes like containerd or CRI-O?",
        options: [
          "REST JSON HTTP/1.1",
          "gRPC over a local UNIX domain socket (CRI)",
          "SOAP XML",
          "Raw SSH tunnels"
        ],
        correctAnswerIndex: 1,
        explanation: "Kubelet communicates with the Container Runtime Interface (CRI) using gRPC calls over a local UNIX socket (e.g. /run/containerd/containerd.sock)."
      }
    ]
  }
};
