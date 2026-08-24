import React from 'react';

export const topicK19Content = {
  description: "Cluster security & authorization: ServiceAccounts, Roles, ClusterRoles, RoleBindings, token projections, and least-privilege security for AI agents.",
  feynmanAnalogy: {
    title: "The Security Badge, The Rulebook & The Keycard Assignment",
    text: "Think of Kubernetes RBAC like a high-security research laboratory: A ServiceAccount is an Employee ID Badge issued to a program (like the Kubeflow MCP Server). A Role is a Permission Rulebook: 'Badge holders in Room A can read documents but cannot touch buttons.' A RoleBinding is the Keycard Assignment that links the Employee ID Badge to the Rulebook. Without a RoleBinding, your AI agent cannot even check if a pod is alive."
  },
  crashLab: {
    title: "The Silent 403 Forbidden Agent Blackout",
    symptom: "The Kubeflow MCP Server tool 'list_training_jobs' crashes with 'ApiException: (403) Reason: Forbidden - User 'system:serviceaccount:kubeflow:mcp-sa' cannot list resource 'trainjobs' in API group 'train.kubeflow.org''.",
    rootCause: "The ServiceAccount used by the MCP Server pod was missing a RoleBinding granting 'get', 'list', and 'watch' verbs on 'trainjobs' in the 'train.kubeflow.org' API group.",
    diagnosticCommand: "kubectl auth can-i list trainjobs --as=system:serviceaccount:kubeflow:mcp-sa -n kubeflow"
  },
  paragraphs: [
    <p key="1">
      Every single request reaching the <code>kube-apiserver</code> passes through three gates: <strong>Authentication &rarr; Authorization (RBAC) &rarr; Admission Control</strong>.
    </p>,
    <p key="2">
      Role-Based Access Control (RBAC) is governed by 4 core objects:
    </p>,
    <ul key="3" className="list-disc pl-5 text-[15px] text-text-secondary leading-[1.8] space-y-2 mb-8">
      <li><strong>`ServiceAccount`:</strong> An identity for processes running inside Pods (e.g. <code>kubeflow-mcp-sa</code>). Automatically mounted at <code>/var/run/secrets/kubernetes.io/serviceaccount/token</code>.</li>
      <li><strong>`Role` (Namespace-Scoped):</strong> Defines permitted verbs (<code>get</code>, <code>list</code>, <code>watch</code>, <code>create</code>, <code>delete</code>) on specific API groups and resources within ONE namespace.</li>
      <li><strong>`ClusterRole` (Cluster-Scoped):</strong> Defines permissions across ALL namespaces in the entire cluster (essential for cluster-wide training operators and node allocators).</li>
      <li><strong>`RoleBinding` / `ClusterRoleBinding`:</strong> The glue that binds a Subject (User, Group, or ServiceAccount) to a Role or ClusterRole.</li>
    </ul>
  ],
  basicExample: `# 1. Define Role with read-only permissions for AI Agent
apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  namespace: kubeflow
  name: mcp-readonly-role
rules:
- apiGroups: ["train.kubeflow.org"]
  resources: ["trainjobs", "trainingruntimes"]
  verbs: ["get", "list", "watch"]
- apiGroups: [""]
  resources: ["pods", "pods/log", "events"]
  verbs: ["get", "list", "watch"]

---
# 2. Bind Role to the MCP Server ServiceAccount
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  namespace: kubeflow
  name: mcp-readonly-binding
subjects:
- kind: ServiceAccount
  name: kubeflow-mcp-sa
  namespace: kubeflow
roleRef:
  kind: Role
  name: mcp-readonly-role
  apiGroup: rbac.authorization.k8s.io`,
  advancedTitle: "Testing Permissions with kubectl auth can-i",
  advancedParagraphs: [
    <p key="1">
      When developing Kubeflow MCP tools or writing Python SDK scripts, you should always verify the exact permissions of your ServiceAccount without trial-and-error:
    </p>
  ],
  advancedExample: `# Check if your ServiceAccount can list training jobs:
kubectl auth can-i list trainjobs.train.kubeflow.org \
  --as=system:serviceaccount:kubeflow:kubeflow-mcp-sa -n kubeflow
# Returns: yes

# Check if your ServiceAccount can delete training jobs (Safety audit!):
kubectl auth can-i delete trainjobs.train.kubeflow.org \
  --as=system:serviceaccount:kubeflow:kubeflow-mcp-sa -n kubeflow
# Returns: no (Safe read-only persona verified!)`,
  spotTheBug: {
    code: `apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  namespace: default
  name: trainer-operator-role
rules:
- apiGroups: [""] # Core group
  resources: ["trainjobs"] # <-- SPOT THE API GROUP MISMATCH BUG!
  verbs: ["*"]`,
    explanation: "API Group Mismatch: 'trainjobs' is a Custom Resource residing in the 'train.kubeflow.org' API group, NOT the core group (''). Placing 'trainjobs' under apiGroups: [''] will fail to grant permissions, causing the controller or agent to fail with HTTP 403 Forbidden."
  },
  quiz: {
    title: "Instant Diagnostic Check: RBAC & Security",
    questions: [
      {
        question: "Which command allows you to check whether a specific ServiceAccount has permission to perform an action?",
        options: [
          "kubectl describe node",
          "kubectl auth can-i <verb> <resource> --as=system:serviceaccount:<namespace>:<sa-name>",
          "kubectl top pod",
          "kubectl config view"
        ],
        correctAnswerIndex: 1,
        explanation: "kubectl auth can-i queries the apiserver authorization layer to verify if a user or ServiceAccount can perform a specific verb on a resource."
      },
      {
        question: "What is the difference between a Role and a ClusterRole?",
        options: [
          "Roles are for Linux; ClusterRoles are for Windows.",
          "A Role grants permissions within a single specific Namespace; a ClusterRole grants permissions cluster-wide across all namespaces.",
          "Roles cost money; ClusterRoles are free.",
          "There is no difference."
        ],
        correctAnswerIndex: 1,
        explanation: "Roles are namespace-scoped, while ClusterRoles are cluster-scoped, applying to cluster-wide resources (like Nodes or CRDs) or all namespaces."
      },
      {
        question: "Where does Kubelet automatically mount the ServiceAccount JWT token inside a Pod container?",
        options: [
          "/etc/passwd",
          "/var/run/secrets/kubernetes.io/serviceaccount/token",
          "/home/user/.ssh/id_rsa",
          "/tmp/token.txt"
        ],
        correctAnswerIndex: 1,
        explanation: "Kubernetes automatically projects the ServiceAccount JWT token, CA certificate, and namespace into /var/run/secrets/kubernetes.io/serviceaccount/."
      }
    ]
  }
};
