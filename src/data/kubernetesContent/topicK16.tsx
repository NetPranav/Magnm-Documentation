import React from 'react';

export const topicK16Content = {
  description: "External ingress traffic routing: Ingress Controllers (Nginx, Traefik, Envoy), TLS termination, the Gateway API, and local debugging with kubectl port-forward.",
  feynmanAnalogy: {
    title: "The Airport Security & Terminal Concourse",
    text: "NodePort is like cutting a hole in the outer wall of every room in the building. Ingress is a Grand Airport Terminal: all incoming international passengers (Internet Traffic) enter through a single secured checkpoint. The Security Guards check passports and inspect SSL certificates (TLS termination). The flight display board reads the URL path (e.g. '/dashboard' goes to Terminal A, '/api/mcp' goes to Terminal B) and routes passengers cleanly to their gate."
  },
  crashLab: {
    title: "The 404 Ingress Black Hole (Missing IngressClass)",
    symptom: "You apply an Ingress resource with valid host and rules, but accessing the domain returns 'HTTP 404 Not Found' or default backend error.",
    rootCause: "The Ingress resource did not specify 'spec.ingressClassName: nginx', or the Ingress Controller was installed with a different class name, causing the controller to completely ignore the routing manifest.",
    diagnosticCommand: "kubectl get ingressclass && kubectl describe ingress <ingress-name>"
  },
  paragraphs: [
    <p key="1">
      While Services operate at Layer 4 (TCP/UDP), modern web applications, the Kubeflow Central Dashboard, and the Kubeflow MCP Server require <strong>Layer 7 (HTTP/HTTPS) routing</strong>.
    </p>,
    <p key="2">
      Ingress architecture involves two components:
    </p>,
    <ul key="3" className="list-disc pl-5 text-[15px] text-text-secondary leading-[1.8] space-y-2 mb-8">
      <li><strong>Ingress Resource:</strong> A declarative manifest defining hostnames, path routes (e.g. <code>/mcp</code> &rarr; <code>mcp-service:8000</code>), and TLS secret certificates.</li>
      <li><strong>Ingress Controller (Nginx, Envoy, Istio):</strong> The actual reverse proxy daemon running in the cluster that watches Ingress manifests and dynamically configures routing rules.</li>
      <li><strong>The Gateway API (Next-Gen):</strong> A modern, role-oriented evolution of Ingress splitting infrastructure ownership between Platform Admins (<code>GatewayClass</code>, <code>Gateway</code>) and App Developers (<code>HTTPRoute</code>, <code>GRPCRoute</code>).</li>
    </ul>
  ],
  basicExample: `apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: kubeflow-mcp-ingress
  namespace: kubeflow
  annotations:
    cert-manager.io/cluster-issuer: "letsencrypt-prod"
spec:
  ingressClassName: nginx
  tls:
  - hosts:
    - mcp.kubeflow.example.com
    secretName: mcp-tls-cert
  rules:
  - host: mcp.kubeflow.example.com
    http:
      paths:
      - path: /
        pathType: Prefix
        backend:
          service:
            name: kubeflow-mcp-server
            port:
              number: 8000`,
  advancedTitle: "Developer Tunneling with kubectl port-forward",
  advancedParagraphs: [
    <p key="1">
      During local development, you don't need a public domain or Ingress controller to test Kubeflow services.
    </p>,
    <p key="2">
      <code>kubectl port-forward</code> creates a secure, encrypted SPDY/HTTP2 tunnel between your local machine and any cluster Pod or Service:
    </p>
  ],
  advancedExample: `# Tunneling the Kubeflow MCP Server to your local machine:
kubectl port-forward svc/kubeflow-mcp-server 8000:8000 -n kubeflow

# Now your local AI client (Cursor / Claude) connects directly to:
# http://localhost:8000/mcp!

# Tunneling the Kubeflow Central Dashboard:
kubectl port-forward svc/istio-ingressgateway 8080:80 -n istio-system`,
  spotTheBug: {
    code: `apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: web-ingress
spec:
  rules:
  - host: api.example.com
    http:
      paths:
      - path: /api
        pathType: Exact
        backend:
          service:
            name: api-svc
            # Missing 'port' specification! <-- SPOT THE INGRESS SCHEMA BUG!`,
    explanation: "Invalid Ingress Schema: Under 'networking.k8s.io/v1', the backend service block strictly requires a 'port' object with either 'number' (e.g. number: 8080) or 'name'. Omitting the port causes the API server to reject the Ingress manifest."
  },
  quiz: {
    title: "Instant Diagnostic Check: Ingress & Gateway API",
    questions: [
      {
        question: "What is the primary difference between a Kubernetes Service and an Ingress?",
        options: [
          "Services operate at Layer 4 (TCP/UDP); Ingress operates at Layer 7 (HTTP/HTTPS) providing host and path-based routing and TLS termination.",
          "Services are only for Go programs; Ingress is for Python programs.",
          "Services cost money; Ingress is always free.",
          "They are completely identical."
        ],
        correctAnswerIndex: 0,
        explanation: "Services provide Layer 4 virtual IPs, while Ingress controllers provide Layer 7 reverse proxy routing (host headers, path routing, SSL certificates)."
      },
      {
        question: "How does 'kubectl port-forward' enable local debugging without exposing services to the public internet?",
        options: [
          "By creating an encrypted bi-directional stream through the kube-apiserver directly to the target Pod/Service socket.",
          "By modifying public DNS servers.",
          "By disabling the node firewall.",
          "By rebooting the cluster."
        ],
        correctAnswerIndex: 0,
        explanation: "kubectl port-forward opens a local listening port on your laptop and tunnels all traffic through the secure Kubernetes API server stream to the destination container."
      },
      {
        question: "Why might an Ingress resource be ignored by the cluster?",
        options: [
          "No Ingress Controller is installed, or the Ingress resource specifies an 'ingressClassName' that does not match any active controller.",
          "The cluster is running Linux.",
          "The Docker image is too large.",
          "The pod has no CPU limit."
        ],
        correctAnswerIndex: 0,
        explanation: "Ingress resources are passive declarations; an active Ingress Controller matching the specified ingressClassName must be running in the cluster to execute the routing."
      }
    ]
  }
};
