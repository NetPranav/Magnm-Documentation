import React from 'react';

export const topicK23Content = {
  description: "Advanced failure diagnostics: Admission webhooks (Mutating / Validating), timeout deadlocks, controller thrashing, and split-brain reconciliation.",
  feynmanAnalogy: {
    title: "The Strict Border Passport Control & The Stalled Line",
    text: "An Admission Webhook is the Strict Border Passport Control before entering the country (etcd). A Mutating Webhook stamps your passport with default settings (e.g. automatically injecting GPU environment variables). A Validating Webhook inspects your passport against security rules (rejecting malformed configurations). If the border officer's telephone line breaks (webhook server timeout) and 'failurePolicy: Fail' is set, the ENTIRE border closes: no one can enter, and all 'kubectl apply' requests hang and die!"
  },
  crashLab: {
    title: "The Webhook Timeout Deadlock (Cluster Freeze)",
    symptom: "All 'kubectl apply' and 'kubectl create' commands hang for 30 seconds and fail with: 'Internal error occurred: failed calling webhook 'validator.kubeflow.org': context deadline exceeded'.",
    rootCause: "The ValidatingWebhookConfiguration has 'failurePolicy: Fail', but the webhook server pod crashed, or network policy / CNI issues block the API server from reaching the webhook port (9443).",
    diagnosticCommand: "kubectl get validatingwebhookconfigurations && kubectl get pods -A | grep -i webhook"
  },
  paragraphs: [
    <p key="1">
      As your Kubernetes and Kubeflow mastery grows, you will encounter complex control plane failures that stem from <strong>Admission Webhooks and Controller Thrashing</strong>.
    </p>,
    <p key="2">
      Key concepts in admission control:
    </p>,
    <ul key="3" className="list-disc pl-5 text-[15px] text-text-secondary leading-[1.8] space-y-2 mb-8">
      <li><strong>Mutating Admission Webhooks:</strong> Intercepts requests <em>before</em> schema validation to inject defaults (e.g. auto-injecting default <code>TrainingRuntime</code> specifications or storage volume mounts).</li>
      <li><strong>Validating Admission Webhooks:</strong> Evaluates complex business logic that cannot be expressed in basic OpenAPI schemas (e.g. ensuring total GPU requests across multi-node ranks match cluster hardware capacity).</li>
      <li><strong>`failurePolicy: Fail` vs `failurePolicy: Ignore`:</strong>
        <br />- <strong>Fail:</strong> Rejects API requests if the webhook server is unreachable (secure, but vulnerable to control plane blockages).
        <br />- <strong>Ignore:</strong> Allows requests through if the webhook server is down (resilient, but skips custom validation).
      </li>
    </ul>
  ],
  basicExample: `apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingWebhookConfiguration
metadata:
  name: trainer-validation-webhook
webhooks:
- name: validator.train.kubeflow.org
  rules:
  - apiGroups: ["train.kubeflow.org"]
    apiVersions: ["v2"]
    operations: ["CREATE", "UPDATE"]
    resources: ["trainjobs"]
    scope: "Namespaced"
  clientConfig:
    service:
      name: trainer-controller-manager
      namespace: kubeflow
      path: "/validate-train-kubeflow-org-v2-trainjob"
      port: 9443
    caBundle: "LS0tLS1CRUdJTiBDRVJUSUZJQ0FURS0tLS0t..."
  admissionReviewVersions: ["v1"]
  sideEffects: None
  timeoutSeconds: 5
  failurePolicy: Fail # Rejects writes if webhook times out!`,
  advancedTitle: "Controller Thrashing & ResourceVersion Conflicts (HTTP 409)",
  advancedParagraphs: [
    <p key="1">
      What causes <strong>Controller Thrashing</strong>?
    </p>,
    <p key="2">
      When two controllers (or two workers inside the same controller) try to update the same object simultaneously without optimistic locking:
    </p>
  ],
  advancedExample: `# Controller Thrashing Pattern (Avoid this!):
# Thread A reads TrainJob (v1) -> Modifies status -> Tries to write v1
# Thread B reads TrainJob (v1) -> Modifies spec   -> Writes v2 (Success!)
# Thread A write fails with HTTP 409 Conflict (v1 != v2)
# Thread A panics or enters tight retry loop without exponential backoff

# Correct Pattern (retry on conflict with exponential backoff):
import "k8s.io/client-go/util/retry"

err := retry.RetryOnConflict(retry.DefaultBackoff, func() error {
    latestJob, err := r.getLiveTrainJob(ctx, key)
    if err != nil { return err }
    latestJob.Status.Phase = "Running"
    return r.Status().Update(ctx, latestJob)
})`,
  spotTheBug: {
    code: `apiVersion: admissionregistration.k8s.io/v1
kind: MutatingWebhookConfiguration
metadata:
  name: broken-webhook
webhooks:
- name: mutator.example.com
  clientConfig:
    url: "http://192.168.1.50:8080/mutate" # <-- SPOT THE SECURITY & PROTOCOL BUG!`,
    explanation: "Insecure Plaintext HTTP in Webhook: The Kubernetes API Server strictly mandates HTTPS (TLS) for all admission webhooks. Providing a plaintext 'http://' URL or missing 'caBundle' certificate will cause the API server to reject the webhook configuration immediately."
  },
  quiz: {
    title: "Instant Diagnostic Check: Webhooks & Controller Thrashing",
    questions: [
      {
        question: "What happens if a ValidatingWebhookConfiguration has 'failurePolicy: Fail' and the webhook backend service crashes?",
        options: [
          "Kubernetes restarts the cluster.",
          "All API creation/update requests matching the webhook rules are blocked and rejected with timeout errors.",
          "Kubernetes automatically disables the webhook.",
          "Requests pass through silently."
        ],
        correctAnswerIndex: 1,
        explanation: "failurePolicy: Fail tells the API server to strictly reject all matching API requests if the webhook cannot be contacted, prioritizing security over availability."
      },
      {
        question: "How do Kubernetes controllers resolve HTTP 409 Conflict errors during high-concurrency status updates?",
        options: [
          "By using client-go 'retry.RetryOnConflict' to re-fetch the latest resourceVersion and re-apply the mutation.",
          "By deleting the database.",
          "By rebooting the worker nodes.",
          "By switching to MySQL."
        ],
        correctAnswerIndex: 0,
        explanation: "HTTP 409 Conflict indicates the resourceVersion has changed. Controllers use RetryOnConflict to pull the newest version, re-execute the patch, and commit again."
      },
      {
        question: "What is the primary difference between a Mutating Webhook and a Validating Webhook?",
        options: [
          "Mutating webhooks can modify the incoming JSON object (e.g. injecting defaults); Validating webhooks can only accept or reject the object without altering it.",
          "Mutating webhooks are written in Python; Validating webhooks in C++.",
          "Mutating webhooks delete pods.",
          "There is no difference."
        ],
        correctAnswerIndex: 0,
        explanation: "Mutating webhooks run first to inject or modify fields; Validating webhooks run second to enforce final pass/fail security rules."
      }
    ]
  }
};
