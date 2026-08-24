import React from 'react';

export const topicK09Content = {
  description: "Declarative application management: How Deployments manage ReplicaSets, rolling updates, maxSurge, maxUnavailable, and instant rollbacks.",
  feynmanAnalogy: {
    title: "The Relay Race Team & The Baton Pass",
    text: "Think of a Deployment like a coach managing a relay race: You never tell individual runners (Pods) what to do. You hand the playbook to the Assistant Coach (ReplicaSet v1). When you upgrade to version 2, the Coach spawns a new Assistant Coach (ReplicaSet v2), who starts hiring new runners while the old assistant gently benches the old runners one by one. If the new runners trip, the Coach instantly blows the whistle and switches back to the old team in 1 second (Rollback)."
  },
  crashLab: {
    title: "The Deadlock of maxUnavailable: 100% vs 0%",
    symptom: "A rolling update begins, all old pods are instantly terminated, the new pods crash on startup, and your entire service goes 100% dark.",
    rootCause: "maxUnavailable was set to 100% (or replica count was 1 with default maxUnavailable: 25%), terminating all healthy replicas before confirming the new version can pass readiness checks.",
    diagnosticCommand: "kubectl rollout status deployment/<name> && kubectl rollout history deployment/<name>"
  },
  paragraphs: [
    <p key="1">
      You almost never create raw Pods or ReplicaSets directly in Kubernetes. Instead, you create a <strong>Deployment</strong>, which manages the declarative lifecycle of your stateless services (such as model serving gateways, web apps, or the Kubeflow Central Dashboard).
    </p>,
    <p key="2">
      The Deployment controller orchestrates updates using two critical dials:
    </p>,
    <ul key="3" className="list-disc pl-5 text-[15px] text-text-secondary leading-[1.8] space-y-2 mb-8">
      <li><strong>`maxSurge` (How many EXTRA pods can be created):</strong> E.g., <code>maxSurge: 25%</code> allows the cluster to temporarily spin up 25% more pods than desired capacity while transitioning.</li>
      <li><strong>`maxUnavailable` (How many pods can be OFFLINE during update):</strong> E.g., <code>maxUnavailable: 0</code> guarantees that zero healthy pods will be terminated until new replacement pods pass their Readiness Probes.</li>
      <li><strong>Revision History & Rollbacks:</strong> Every time <code>spec.template</code> changes, a new ReplicaSet is created. If a bad image is deployed, running <code>kubectl rollout undo</code> instantly points the service back to the previous stable ReplicaSet.</li>
    </ul>
  ],
  basicExample: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: model-inference-gateway
spec:
  replicas: 4
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1        # Max 5 pods during deployment
      maxUnavailable: 0  # 100% uptime guaranteed!
  selector:
    matchLabels:
      app: inference
  template:
    metadata:
      labels:
        app: inference
    spec:
      containers:
      - name: gateway
        image: kubeflow/gateway:v1.2.0
        ports:
        - containerPort: 8080`,
  advancedTitle: "Rollout Forensics & Canary Deployments",
  advancedParagraphs: [
    <p key="1">
      When updating model serving endpoints in production, you can inspect the rollout progression in real-time or instantly revert broken updates:
    </p>
  ],
  advancedExample: `# 1. Trigger update
kubectl set image deployment/model-inference-gateway gateway=kubeflow/gateway:v2.0.0

# 2. Watch rollout in real-time
kubectl rollout status deployment/model-inference-gateway

# 3. If new version fails health checks, undo immediately:
kubectl rollout undo deployment/model-inference-gateway

# 4. View revision history:
kubectl rollout history deployment/model-inference-gateway`,
  spotTheBug: {
    code: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: api-server
spec:
  replicas: 3
  selector:
    matchLabels:
      app: web # <-- Selector matches 'app: web'
  template:
    metadata:
      labels:
        app: backend # <-- SPOT THE LABEL MISMATCH BUG!
    spec:
      containers:
      - name: web
        image: nginx`,
    explanation: "Immutable Selector Mismatch: The Deployment spec.selector (app: web) does not match the spec.template.metadata.labels (app: backend). The Kubernetes API server will reject this YAML with 'selector does not match template labels' because the controller wouldn't be able to identify which Pods it owns."
  },
  quiz: {
    title: "Instant Diagnostic Check: Deployments & Rollouts",
    questions: [
      {
        question: "How does a Kubernetes Deployment achieve zero-downtime rolling upgrades?",
        options: [
          "By restarting the physical Linux worker nodes.",
          "By creating a new ReplicaSet, waiting for new Pods to pass Readiness Probes, and only then terminating old Pods according to maxSurge and maxUnavailable.",
          "By caching all HTTP requests in memory during the reboot.",
          "By changing the DNS name of the cluster."
        ],
        correctAnswerIndex: 1,
        explanation: "Deployments use dual ReplicaSets, ensuring replacement Pods pass Readiness Probes before gradually terminating old Pods."
      },
      {
        question: "What is the effect of setting 'maxUnavailable: 0' in a Deployment rolling update strategy?",
        options: [
          "The Deployment will never update.",
          "No existing healthy pods will be terminated until a new pod has successfully started and passed readiness checks.",
          "The Deployment can scale to infinity.",
          "Pods can only run on master nodes."
        ],
        correctAnswerIndex: 1,
        explanation: "Setting maxUnavailable: 0 ensures that your available capacity never dips below 100% of the desired replica count during an update."
      },
      {
        question: "Which command instantly rolls back a failed Deployment to its previous working revision?",
        options: [
          "kubectl delete deployment",
          "kubectl rollout undo deployment/<name>",
          "kubectl restart pods",
          "kubectl revert cluster"
        ],
        correctAnswerIndex: 1,
        explanation: "kubectl rollout undo tells the Deployment controller to point back to the previous ReplicaSet revision immediately."
      }
    ]
  }
};
