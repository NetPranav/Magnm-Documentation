import React from 'react';

export const topicK14Content = {
  description: "Virtual IP routing: ClusterIP, NodePort, LoadBalancer, EndpointSlices, and CoreDNS internal service discovery.",
  feynmanAnalogy: {
    title: "The Reception Desk & The Internal Company Phone Directory",
    text: "Pods are born and die with ephemeral IP addresses (like employees constantly changing desks). If you try to call an individual Pod IP directly, they might be gone tomorrow. A Kubernetes Service is a permanent Reception Desk (Virtual IP): you always dial the exact same phone number (e.g. 'http://model-registry:8080'). The receptionist checks the company directory (EndpointSlice) and instantly forwards your call to an active employee who is at their desk (passing readiness checks)."
  },
  crashLab: {
    title: "The Missing Endpoints Mystery (Endpoints: <none>)",
    symptom: "You create a Service and try to curl it, but get 'Connection refused' or HTTP 503. Running 'kubectl describe svc <name>' shows 'Endpoints: <none>'.",
    rootCause: "The Service's 'spec.selector' does not match the 'spec.template.metadata.labels' of the target Pods, or the target Pods have failed their Readiness Probes.",
    diagnosticCommand: "kubectl get endpointslices -l kubernetes.io/service-name=<svc-name>"
  },
  paragraphs: [
    <p key="1">
      Because Pods are ephemeral, Kubernetes provides the <strong>Service</strong> abstraction to deliver permanent IP addresses, automatic DNS names, and round-robin load balancing.
    </p>,
    <p key="2">
      The 4 core Service types:
    </p>,
    <ul key="3" className="list-disc pl-5 text-[15px] text-text-secondary leading-[1.8] space-y-2 mb-8">
      <li><strong>`ClusterIP` (Default):</strong> Exposes the Service on an internal virtual IP reachable only from inside the cluster. Perfect for databases, Model Registry, and internal APIs.</li>
      <li><strong>`NodePort`:</strong> Allocates a dedicated port (range 30000–32767) across <em>every worker node's physical IP</em>. Accessing <code>http://&lt;node-ip&gt;:31200</code> routes traffic to the backend pods.</li>
      <li><strong>`LoadBalancer`:</strong> Integrates with cloud providers (AWS NLB, GCP Load Balancer) to provision an external public IP routing into your NodePort/ClusterIP.</li>
      <li><strong>`EndpointSlice`:</strong> The high-performance data structure that tracks the live healthy Pod IPs backing a Service, scaling efficiently to tens of thousands of endpoints.</li>
    </ul>
  ],
  basicExample: `apiVersion: v1
kind: Service
metadata:
  name: model-registry-service
  namespace: kubeflow
spec:
  type: ClusterIP
  selector:
    app: model-registry # Targets pods with this label
  ports:
  - name: grpc
    port: 8080
    targetPort: 8080`,
  advancedTitle: "CoreDNS Resolution & FQDN Architecture",
  advancedParagraphs: [
    <p key="1">
      How do Pods discover each other by name across namespaces?
    </p>,
    <p key="2">
      Through <strong>CoreDNS</strong>. When you query <code>model-registry-service</code> from a pod in the <code>kubeflow</code> namespace, CoreDNS resolves the Fully Qualified Domain Name (FQDN):
      <code>&lt;service-name&gt;.&lt;namespace&gt;.svc.cluster.local</code> &rarr; <code>10.96.42.100</code>.
    </p>
  ],
  advancedExample: `# From any Pod in the cluster:
# 1. Short name (if in same namespace):
curl http://model-registry-service:8080/health

# 2. Cross-namespace query:
curl http://model-registry-service.kubeflow.svc.cluster.local:8080/health

# 3. Inspecting CoreDNS resolution:
nslookup model-registry-service.kubeflow.svc.cluster.local`,
  spotTheBug: {
    code: `apiVersion: v1
kind: Service
metadata:
  name: trainer-api
spec:
  selector:
    app: trainer
  ports:
  - port: 80
    targetPort: 8080 # App container is listening on port 9000! <-- SPOT THE BUG!`,
    explanation: "Port vs targetPort Mismatch: 'port' is the port the Service listens on, while 'targetPort' is the actual port your container process is listening on inside the Pod. If targetPort is 8080 but your Python script runs on 9000, traffic reaches the container interface and receives 'Connection refused'."
  },
  quiz: {
    title: "Instant Diagnostic Check: Services & Kube-DNS",
    questions: [
      {
        question: "What is the full standard Fully Qualified Domain Name (FQDN) for a Kubernetes Service named 'db' in namespace 'production'?",
        options: [
          "db.production.cluster.com",
          "db.production.svc.cluster.local",
          "production.db.k8s.local",
          "http://db:production"
        ],
        correctAnswerIndex: 1,
        explanation: "The standard Kubernetes DNS scheme is <service>.<namespace>.svc.cluster.local."
      },
      {
        question: "Why does a Service report 'Endpoints: <none>'?",
        options: [
          "The Service is running out of disk space.",
          "The Service's label selector does not match any running Pods, or all matching Pods have failed their Readiness Probes.",
          "The CoreDNS server is disabled.",
          "The cluster is using IPv6."
        ],
        correctAnswerIndex: 1,
        explanation: "Endpoints are populated by matching label selectors and passing readiness checks. If labels mismatch or pods are unready, endpoints remain empty."
      },
      {
        question: "Which Service type is accessible strictly from within the Kubernetes cluster and has no external access by default?",
        options: [
          "NodePort",
          "LoadBalancer",
          "ClusterIP",
          "ExternalName"
        ],
        correctAnswerIndex: 2,
        explanation: "ClusterIP assigns an internal-only virtual IP that is unreachable from outside the cluster network."
      }
    ]
  }
};
