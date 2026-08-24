import React from 'react';

export const topicK22Content = {
  description: "Building production Kubernetes operators in Go: controller-runtime, Informers, WorkQueues, event filtering, and status reconciliation.",
  feynmanAnalogy: {
    title: "The Stock Ticker, In-Memory Cache & Work Order Conveyor Belt",
    text: "Building a controller in Go is like running a high-speed trading desk: You never poll the exchange (apiserver) in a loop. You subscribe to a live Stock Ticker stream (Informer Watch). The Informer stores the latest prices in a local fast memory cache (Lister / Indexer). When a stock of interest moves (Event Handler), it drops a tiny Ticket into a FIFO Conveyor Belt (WorkQueue). The Trader (Reconcile worker) picks up the ticket, looks at the local cache in microseconds, and executes the trade."
  },
  crashLab: {
    title: "The Direct API Server Query Throttling Trap",
    symptom: "Your custom Go controller causes kube-apiserver latency to spike to 45 seconds, and your controller logs are flooded with 'HTTP 429 Too Many Requests'.",
    rootCause: "Inside the Reconcile() loop, the developer called 'r.Client.Get(DirectAPI)' instead of using the controller-runtime split client with local cache, causing every reconciliation tick to issue an expensive un-cached read directly to etcd.",
    diagnosticCommand: "grep -r 'client.Reader' pkg/controller/"
  },
  paragraphs: [
    <p key="1">
      All official Kubeflow operators (including <code>kubeflow/trainer</code> and <code>kubeflow/katib</code>) are built in Go using the official <strong>Kubernetes `controller-runtime`</strong> framework (the foundation of Kubebuilder and Operator SDK).
    </p>,
    <p key="2">
      The 4 core primitives of Go controller architecture:
    </p>,
    <ul key="3" className="list-disc pl-5 text-[15px] text-text-secondary leading-[1.8] space-y-2 mb-8">
      <li><strong>Informer / Watch:</strong> Opens an HTTP/2 chunked streaming connection to the API server, maintaining a local in-memory cache of cluster objects.</li>
      <li><strong>Event Handlers & Predicates:</strong> Filters noise (e.g. ignoring status-only changes) and queues the object's <code>NamespacedName</code> into the WorkQueue.</li>
      <li><strong>Rate-Limiting WorkQueue:</strong> Deduplicates requests and handles exponential backoff retries when reconciliations fail.</li>
      <li><strong>Reconciler:</strong> A stateless function implementing <code>Reconcile(ctx, req) (ctrl.Result, error)</code> that inspects the local cache and converges cluster state.</li>
    </ul>
  ],
  basicExample: `package controller

import (
    "context"
    ctrl "sigs.k8s.io/controller-runtime"
    "sigs.k8s.io/controller-runtime/pkg/client"
    trainv2 "github.com/kubeflow/trainer/api/v2"
)

type TrainJobReconciler struct {
    client.Client // Split client (reads from in-memory cache, writes to API server)
}

func (r *TrainJobReconciler) Reconcile(ctx context.Context, req ctrl.Request) (ctrl.Result, error) {
    var trainJob trainv2.TrainJob
    // Reads instantly from local Informer cache!
    if err := r.Get(ctx, req.NamespacedName, &trainJob); err != nil {
        return ctrl.Result{}, client.IgnoreNotFound(err)
    }

    // Process reconciliation logic...
    return ctrl.Result{}, nil
}

func (r *TrainJobReconciler) SetupWithManager(mgr ctrl.Manager) error {
    return ctrl.NewControllerManagedBy(mgr).
        For(&trainv2.TrainJob{}).
        Complete(r)
}`,
  advancedTitle: "Watching Child Resources with Owns()",
  advancedParagraphs: [
    <p key="1">
      How does the Kubeflow Trainer controller know to re-run <code>Reconcile()</code> when one of its worker Pods crashes?
    </p>,
    <p key="2">
      By setting an <strong>OwnerReference</strong> on child Pods and registering <code>Owns(&corev1.Pod{})</code> in the controller manager. Whenever a child Pod transitions state, the controller runtime automatically identifies the parent TrainJob and enqueues it for immediate reconciliation:
    </p>
  ],
  advancedExample: `func (r *TrainJobReconciler) SetupWithManager(mgr ctrl.Manager) error {
    return ctrl.NewControllerManagedBy(mgr).
        For(&trainv2.TrainJob{}).
        // Automatically re-reconciles TrainJob when any child Pod changes state!
        Owns(&corev1.Pod{}).
        Complete(r)
}`,
  spotTheBug: {
    code: `// Buggy reconcile loop:
func (r *Reconciler) Reconcile(ctx context.Context, req ctrl.Request) (ctrl.Result, error) {
    // Calling un-cached live API server directly in loop:
    var node corev1.Node
    r.DirectClient.Get(ctx, client.ObjectKey{Name: "worker-1"}, &node) // <-- SPOT THE DIRECT READ BUG!
    return ctrl.Result{}, nil
}`,
    explanation: "Direct Un-Cached API Reads: In high-scale clusters, bypassing the controller's Informer cache to make direct API server calls will overwhelm the kube-apiserver with thousands of HTTP requests, triggering rate limits and degrading cluster health."
  },
  quiz: {
    title: "Instant Diagnostic Check: Controller Architecture",
    questions: [
      {
        question: "Why does controller-runtime use an in-memory Informer cache for 'Get' and 'List' operations?",
        options: [
          "To avoid expensive direct read requests to the kube-apiserver and etcd on every reconciliation tick.",
          "Because Go does not support HTTP requests.",
          "To store passwords in memory.",
          "To bypass Linux kernel permissions."
        ],
        correctAnswerIndex: 0,
        explanation: "Informer caches keep local copies of cluster state synchronized via HTTP/2 streaming watches, allowing instantaneous local reads without hammering the API server."
      },
      {
        question: "What does registering '.Owns(&corev1.Pod{})' in a controller setup achieve?",
        options: [
          "It deletes all pods in the cluster.",
          "It instructs the controller manager to watch child Pods that have an OwnerReference pointing to this parent object and automatically enqueue the parent for reconciliation.",
          "It changes the pod's root password.",
          "It compiles the pod's Docker image."
        ],
        correctAnswerIndex: 1,
        explanation: "Owns() creates an automatic event mapping: whenever a child resource owned by the parent changes, the parent's key is enqueued for reconciliation."
      },
      {
        question: "What should a controller's Reconcile() method return when an object is deleted and returns 'NotFound'?",
        options: [
          "Panic and crash the controller.",
          "ctrl.Result{}, client.IgnoreNotFound(err) to cleanly acknowledge deletion without error requeuing.",
          "ctrl.Result{Requeue: true}, err",
          "Re-create the deleted object immediately."
        ],
        correctAnswerIndex: 1,
        explanation: "When an object is deleted, client.IgnoreNotFound(err) returns nil error and no requeue, allowing the deletion reconciliation to complete cleanly."
      }
    ]
  }
};
