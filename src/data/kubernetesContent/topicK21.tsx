import React from 'react';

export const topicK21Content = {
  description: "Extending the Kubernetes API: Custom Resource Definitions (CRDs), OpenAPI v3 validation, schema defaulting, and status/scale subresources.",
  feynmanAnalogy: {
    title: "Teaching the King a Brand New Word",
    text: "When Kubernetes is born, its vocabulary is small: it knows words like 'Pod', 'Service', and 'Node'. But Kubernetes doesn't know what a 'TrainJob' or 'LLMFineTuning' is. A Custom Resource Definition (CRD) is teaching the King (kube-apiserver) a brand new dictionary word with strict grammatical rules (OpenAPI v3 schema). Once registered, the King accepts, stores, and validates 'TrainJob' manifests in etcd just like any native Kubernetes object!"
  },
  crashLab: {
    title: "The Schema Validation Rejection (CRD Version Loss)",
    symptom: "You apply a Kubeflow TrainJob manifest, but kubectl rejects it with: 'error: unable to recognize 'trainjob.yaml': no matches for kind 'TrainJob' in version 'train.kubeflow.org/v2''.",
    rootCause: "The TrainJob CRD has not been installed on the cluster, or the installed CRD version (e.g. v1alpha1) does not support the v2 API group.",
    diagnosticCommand: "kubectl get crd | grep -i kubeflow"
  },
  paragraphs: [
    <p key="1">
      <strong>Custom Resource Definitions (CRDs)</strong> are the bedrock of the entire Kubeflow platform. They allow developers to extend the Kubernetes API without modifying the core Kubernetes codebase.
    </p>,
    <p key="2">
      Anatomy of a production CRD:
    </p>,
    <ul key="3" className="list-disc pl-5 text-[15px] text-text-secondary leading-[1.8] space-y-2 mb-8">
      <li><strong>Group, Version & Kind (GVK):</strong> E.g., Group: <code>train.kubeflow.org</code>, Version: <code>v2</code>, Kind: <code>TrainJob</code>.</li>
      <li><strong>OpenAPI v3 Schema Validation:</strong> Enforces data types, required fields, minimum/maximum values, and regex patterns at the <code>kube-apiserver</code> boundary before etcd writes.</li>
      <li><strong>Subresources (`/status` & `/scale`):</strong> The <code>/status</code> subresource decouples user spec edits from controller status updates, preventing concurrency conflicts.</li>
      <li><strong>Printer Columns:</strong> Configures which columns appear when running <code>kubectl get trainjobs</code> (e.g. STATUS, RUNTIME, AGE).</li>
    </ul>
  ],
  basicExample: `apiVersion: apiextensions.k8s.io/v1
kind: CustomResourceDefinition
metadata:
  name: trainjobs.train.kubeflow.org
spec:
  group: train.kubeflow.org
  names:
    kind: TrainJob
    plural: trainjobs
    singular: trainjob
    shortNames: ["tj"]
  scope: Namespaced
  versions:
  - name: v2
    served: true
    storage: true
    subresources:
      status: {} # Enables dedicated /status endpoint!
    schema:
      openAPIV3Schema:
        type: object
        required: ["spec"]
        properties:
          spec:
            type: object
            required: ["trainer"]
            properties:
              runtime:
                type: string
              numNodes:
                type: integer
                minimum: 1`,
  advancedTitle: "The Status Subresource & RBAC Separation",
  advancedParagraphs: [
    <p key="1">
      Why is the <code>subresources.status</code> block so critical in CRD design?
    </p>,
    <p key="2">
      Without it, any user with permission to edit a TrainJob could forge the status to say <code>phase: Succeeded</code>! Enabling the status subresource creates a separate RBAC endpoint (<code>trainjobs/status</code>), allowing users to write to <code>spec</code> while reserving <code>status</code> writes exclusively for the Kubeflow controller:
    </p>
  ],
  advancedExample: `# Inspecting registered CRDs in your cluster:
kubectl get crds | grep kubeflow
# trainjobs.train.kubeflow.org            2026-08-20T10:00:00Z
# trainingruntimes.train.kubeflow.org     2026-08-20T10:00:00Z

# Inspecting CRD OpenAPI schema:
kubectl explain trainjob.spec.trainer`,
  spotTheBug: {
    code: `apiVersion: apiextensions.k8s.io/v1
kind: CustomResourceDefinition
metadata:
  name: trainjobs.train.kubeflow.org
spec:
  group: train.kubeflow.org
  versions:
  - name: v2
    served: true
    storage: false # <-- SPOT THE CRD STORAGE BUG!`,
    explanation: "Missing Storage Version: Every CRD must have exactly ONE version marked with 'storage: true'. The storage version tells etcd which schema version to use when persisting the raw JSON record. Setting 'storage: false' across all versions causes the API server to reject the CRD."
  },
  quiz: {
    title: "Instant Diagnostic Check: CRDs",
    questions: [
      {
        question: "What does the 'subresources: status: {}' block in a CRD definition accomplish?",
        options: [
          "It speeds up internet connection.",
          "It isolates status updates from spec updates, enabling separate RBAC permissions and preventing spec changes during status patches.",
          "It converts the CRD into a Deployment.",
          "It automatically writes logs to S3."
        ],
        correctAnswerIndex: 1,
        explanation: "The status subresource separates /status API calls from main object updates, ensuring users cannot tamper with controller-managed status fields and reducing concurrency conflicts."
      },
      {
        question: "What schema format is used by Kubernetes CRDs to validate fields at the API server boundary?",
        options: [
          "XML DTD",
          "OpenAPI v3 Validation Schema",
          "Protobuf v2",
          "GraphQL Schema"
        ],
        correctAnswerIndex: 1,
        explanation: "Kubernetes CRDs use OpenAPI v3 validation schemas to enforce structural types, required fields, and constraints before saving objects."
      },
      {
        question: "How many versions in a multi-version CRD must have 'storage: true'?",
        options: [
          "All versions",
          "Exactly one version",
          "Zero versions",
          "At least two versions"
        ],
        correctAnswerIndex: 1,
        explanation: "Exactly one version in a CRD must be designated as the storage version (storage: true), which determines how the resource is serialized inside etcd."
      }
    ]
  }
};
