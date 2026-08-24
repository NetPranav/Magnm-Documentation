import React from 'react';

export const topicK10Content = {
  description: "Managing stateful distributed systems: StatefulSets (ordered indexes, dedicated PVCs) and DaemonSets (cluster-wide node agents).",
  feynmanAnalogy: {
    title: "The Numbered Locker Room & The Janitor on Every Floor",
    text: "Deployments treat pods like cattle (random names like web-7d8f9, interchangeable). A StatefulSet treats pods like a Numbered Locker Room (pod-0, pod-1, pod-2). Pod-0 always owns Locker 0 (PVC-0). If Pod-0 dies, it is rebuilt with the exact same name and re-attached to the exact same locker. A DaemonSet, on the other hand, is a Janitor on Every Floor: it guarantees that exactly one copy of the pod runs on every single worker node in the building (like GPU drivers or log collectors)."
  },
  crashLab: {
    title: "The Split-Brain Stateful Volume Lock Deadlock",
    symptom: "A StatefulSet pod hangs in 'Terminating' for 15 minutes, while the replacement pod cannot start, reporting 'Multi-Attach error for volume: Volume is already exclusively attached to one node'.",
    rootCause: "A worker node lost network connectivity. Kubernetes cannot safely confirm the old Pod is dead. Because ReadWriteOnce cloud disks (EBS, GPD) can only be attached to 1 VM, the storage controller refuses to attach the disk to the new node to prevent split-brain filesystem corruption.",
    diagnosticCommand: "kubectl describe pod <pod-name> | grep -A 5 'Volumes:'"
  },
  paragraphs: [
    <p key="1">
      Not all workloads are stateless web servers. Distributed databases (PostgreSQL, Cassandra), message queues (Kafka), and distributed ML caching nodes require <strong>deterministic identity and dedicated persistent storage</strong>.
    </p>,
    <p key="2">
      Kubernetes provides two specialized workload controllers:
    </p>,
    <ul key="3" className="list-disc pl-5 text-[15px] text-text-secondary leading-[1.8] space-y-2 mb-8">
      <li><strong>StatefulSets:</strong> Provides:
        <br />1. <em>Stable, unique network identifiers:</em> Pods get deterministic hostnames (<code>redis-0</code>, <code>redis-1</code>, <code>redis-2</code>).
        <br />2. <em>Stable, persistent storage:</em> Uses <code>volumeClaimTemplates</code> to provision a dedicated PersistentVolume for each index that survives pod deletions.
        <br />3. <em>Ordered deployment and scaling:</em> Pod-1 only starts after Pod-0 is completely healthy.
      </li>
      <li><strong>DaemonSets:</strong> Automatically schedules exactly one Pod onto every node (or a subset matching node selectors). Essential for:
        <br />- NVIDIA GPU Device Plugins (<code>nvidia-device-plugin-daemonset</code>)
        <br />- Log collectors (Fluentd, Promtail)
        <br />- Network CNI agents (Calico, Cilium)
      </li>
    </ul>
  ],
  basicExample: `apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: ml-data-cache
spec:
  serviceName: "cache-service"
  replicas: 3
  selector:
    matchLabels:
      app: cache
  template:
    metadata:
      labels:
        app: cache
    spec:
      containers:
      - name: redis
        image: redis:7.2
        ports:
        - containerPort: 6379
          name: web
        volumeMounts:
        - name: data
          mountPath: /data
  # Automatically creates a dedicated PVC for each replica (data-ml-data-cache-0, etc.)
  volumeClaimTemplates:
  - metadata:
      name: data
    spec:
      accessModes: [ "ReadWriteOnce" ]
      resources:
        requests:
          storage: 50Gi`,
  advancedTitle: "DaemonSets for NVIDIA GPU & Hardware Acceleration",
  advancedParagraphs: [
    <p key="1">
      In Kubeflow clusters, how does Kubelet know that Worker 2 has 8x NVIDIA A100 GPUs available?
    </p>,
    <p key="2">
      Through the <strong>NVIDIA Device Plugin DaemonSet</strong>. The DaemonSet runs on every GPU node, discovers the local NVML devices (<code>/dev/nvidia0</code> to <code>/dev/nvidia7</code>), and registers <code>nvidia.com/gpu: 8</code> with Kubelet via the gRPC Device Plugin API:
    </p>
  ],
  advancedExample: `apiVersion: apps/v1
kind: DaemonSet
metadata:
  name: nvidia-device-plugin-daemonset
  namespace: kube-system
spec:
  selector:
    matchLabels:
      name: nvidia-device-plugin-ds
  template:
    metadata:
      labels:
        name: nvidia-device-plugin-ds
    spec:
      # Only run on nodes equipped with NVIDIA GPUs
      nodeSelector:
        accelerator: nvidia-gpu
      tolerations:
      - key: nvidia.com/gpu
        operator: Exists
        effect: NoSchedule
      containers:
      - image: nvcr.io/nvidia/k8s-device-plugin:v0.15.0
        name: nvidia-device-plugin-ctr
        securityContext:
          allowPrivilegeEscalation: false
          capabilities:
            drop: ["ALL"]
        volumeMounts:
        - name: device-plugin
          mountPath: /var/lib/kubelet/device-plugins
      volumes:
      - name: device-plugin
        hostPath:
          path: /var/lib/kubelet/device-plugins`,
  spotTheBug: {
    code: `apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: distributed-db
spec:
  replicas: 3
  # Missing 'serviceName' field! <-- SPOT THE BUG!
  selector:
    matchLabels:
      app: db
  template:
    metadata:
      labels:
        app: db
    spec:
      containers:
      - name: db
        image: postgres`,
    explanation: "Missing serviceName: StatefulSets strictly require a 'serviceName' pointing to a Headless Service (clusterIP: None). Without 'serviceName', Kubernetes cannot generate stable network DNS identities (db-0.serviceName, db-1.serviceName) for the stateful replicas."
  },
  quiz: {
    title: "Instant Diagnostic Check: StatefulSets & DaemonSets",
    questions: [
      {
        question: "What happens to the PersistentVolumeClaim (PVC) when a StatefulSet pod (e.g. redis-1) is deleted?",
        options: [
          "The PVC is automatically deleted and data is wiped.",
          "The PVC remains completely untouched. When the replacement redis-1 pod is scheduled, it reattaches to the exact same PVC.",
          "The PVC is converted into a ConfigMap.",
          "The PVC is cloned to all other nodes."
        ],
        correctAnswerIndex: 1,
        explanation: "StatefulSets preserve PVCs to prevent accidental data loss. When redis-1 is rescheduled, it automatically binds back to 'data-redis-1'."
      },
      {
        question: "Which Kubernetes resource guarantees that exactly one instance of a Pod runs on every single worker node in the cluster?",
        options: [
          "Deployment",
          "DaemonSet",
          "ReplicaSet",
          "CronJob"
        ],
        correctAnswerIndex: 1,
        explanation: "A DaemonSet ensures all (or selected) nodes run a copy of a Pod, making it the standard choice for GPU device plugins, log forwarders, and network daemons."
      },
      {
        question: "Why do StatefulSets require a Headless Service (serviceName)?",
        options: [
          "To provide free SSL certificates.",
          "To allow direct DNS resolution to specific individual pod hostnames (e.g. pod-0.service.namespace.svc.cluster.local).",
          "To encrypt pod logs.",
          "To block internet access."
        ],
        correctAnswerIndex: 1,
        explanation: "A Headless Service allows CoreDNS to return individual A records for each numbered pod (pod-0, pod-1), giving each stateful replica a permanent, deterministic network address."
      }
    ]
  }
};
