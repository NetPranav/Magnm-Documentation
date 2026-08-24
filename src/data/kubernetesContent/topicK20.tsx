import React from 'react';

export const topicK20Content = {
  description: "How Kubernetes thinks: Edge-triggered vs Level-triggered control loops, declarative desired state vs actual state, and self-healing mechanics.",
  feynmanAnalogy: {
    title: "The Automatic Thermostat",
    text: "Traditional software is Imperative (Edge-Triggered): you press a button to turn the heater on once. If a cold draft blows through the window, the heater doesn't care. Kubernetes is Declarative (Level-Triggered), like a Smart Thermostat: you set the dial to 'Desired State = 72°F'. Every 5 seconds, the thermostat observes the current room temperature (Actual State), compares the two, and turns on the furnace until the room hits 72°F. If someone kicks the furnace, the thermostat detects the drift and orders a replacement furnace automatically."
  },
  crashLab: {
    title: "The Imperative State Drift Collapse",
    symptom: "A developer manually runs 'docker stop' on a container or changes an iptables rule on a worker node. Why does Kubernetes undo their manual change within 5 seconds?",
    rootCause: "Kubernetes controllers operate on level-triggered continuous reconciliation. The controller observes that actual state != desired state in etcd and immediately executes corrective action to re-align reality with declaration.",
    diagnosticCommand: "kubectl get events --sort-by='.metadata.creationTimestamp' -A"
  },
  paragraphs: [
    <p key="1">
      The entire philosophy of Kubernetes and the Kubeflow ecosystem is encapsulated in a single infinite loop: <strong>The Reconciliation Loop</strong>.
    </p>,
    <p key="2">
      The 3 stages of every Kubernetes controller:
    </p>,
    <ul key="3" className="list-disc pl-5 text-[15px] text-text-secondary leading-[1.8] space-y-2 mb-8">
      <li><strong>1. Observe:</strong> The controller watches for events from the <code>kube-apiserver</code> via HTTP/2 streaming Informers, querying the current <strong>Actual State</strong>.</li>
      <li><strong>2. Compare:</strong> The controller calculates the delta between <strong>Desired State (`spec`)</strong> and <strong>Actual State (`status`)</strong>.</li>
      <li><strong>3. Reconcile:</strong> The controller takes idempotent actions to drive Actual State toward Desired State (e.g. spawning pods, allocating GPUs, updating status conditions).</li>
    </ul>
  ],
  basicExample: `// The Universal Controller Reconciliation Loop in Go:
func (r *Reconciler) Reconcile(ctx context.Context, req ctrl.Request) (ctrl.Result, error) {
    // 1. Observe: Fetch the desired state from etcd
    var trainJob trainv2.TrainJob
    if err := r.Get(ctx, req.NamespacedName, &trainJob); err != nil {
        return ctrl.Result{}, client.IgnoreNotFound(err)
    }

    // 2. Compare: Are worker pods currently running?
    var podList corev1.PodList
    r.List(ctx, &podList, client.MatchingLabels{"job-name": trainJob.Name})

    // 3. Reconcile: If desired != actual, take corrective action!
    if len(podList.Items) < int(trainJob.Spec.NumNodes) {
        r.createWorkerPod(ctx, &trainJob)
        return ctrl.Result{Requeue: true}, nil
    }

    return ctrl.Result{}, nil
}`,
  advancedTitle: "Level-Triggered vs Edge-Triggered Systems",
  advancedParagraphs: [
    <p key="1">
      Why is Kubernetes so resilient to network drops and node restarts?
    </p>,
    <p key="2">
      Because it is <strong>Level-Triggered</strong>: controllers do not care about the history of individual state transition events; they only care about the <em>current level (state)</em> of the world. Even if 100 event notifications are dropped during a network outage, the next reconciliation cycle reads the current state and repairs all discrepancies:
    </p>
  ],
  advancedExample: `# Edge-Triggered (Fragile):
# Event: "Button Clicked" -> If packet lost, action never happens!

# Level-Triggered (Kubernetes & Kubeflow):
# Desired: Replicas = 3
# Actual:  Replicas = 1
# Delta:   Create 2 Pods! (Idempotent, self-healing, crash-resilient)`,
  spotTheBug: {
    code: `// A non-idempotent controller:
func (r *Reconciler) Reconcile(ctx context.Context, req ctrl.Request) (ctrl.Result, error) {
    // BUG: Creating a new Pod on every reconcile without checking if one exists!
    r.createPod(req.Name) // <-- SPOT THE NON-IDEMPOTENT BUG!
    return ctrl.Result{}, nil
}`,
    explanation: "Non-Idempotent Reconciliation: Reconcile() can be called dozens of times for a single change (due to resyncs, watches, or updates). A controller MUST be idempotent: it must first inspect whether the Pod already exists before creating it, otherwise it will spawn hundreds of duplicate Pods on every resync event."
  },
  quiz: {
    title: "Instant Diagnostic Check: Reconciliation Loop",
    questions: [
      {
        question: "What are the three fundamental steps executed by every Kubernetes controller in an infinite loop?",
        options: [
          "Compile, Link, Execute",
          "Observe (read actual state), Compare (calculate delta with spec), Reconcile (take corrective action)",
          "Download, Unzip, Delete",
          "Authenticate, Encrypt, Terminate"
        ],
        correctAnswerIndex: 1,
        explanation: "The core reconciliation loop continuously executes: Observe actual state -> Compare with desired spec -> Reconcile differences."
      },
      {
        question: "Why is a Level-Triggered design superior to an Edge-Triggered design for distributed cloud systems?",
        options: [
          "It uses less hard drive space.",
          "It is self-healing: even if network event notifications are dropped, the controller inspects the current state of the world on the next tick and fixes any drift.",
          "It only works in Go.",
          "It avoids using IP addresses."
        ],
        correctAnswerIndex: 1,
        explanation: "Level-triggered systems reconcile based on the current state of the system rather than missed transition signals, guaranteeing convergence even after network partitions."
      },
      {
        question: "What does it mean for a controller's Reconcile() method to be 'Idempotent'?",
        options: [
          "It runs only once per year.",
          "Running the Reconcile function multiple times with the same input produces the exact same result without unintended side effects (like spawning duplicate pods).",
          "It cannot use memory.",
          "It only runs on master nodes."
        ],
        correctAnswerIndex: 1,
        explanation: "Idempotency guarantees that repeated execution of the reconciliation loop with identical state produces no additional side-effects."
      }
    ]
  }
};
