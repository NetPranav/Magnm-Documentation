import React from 'react';

export const topicK04Content = {
  description: "Inside the Control Plane: How kube-apiserver, etcd, kube-scheduler, and kube-controller-manager coordinate cluster state.",
  feynmanAnalogy: {
    title: "The 4 High Officers of the Kingdom",
    text: "Picture the Control Plane as a royal castle: The Gatekeeper (kube-apiserver) stands at the drawbridge—no one enters or speaks to the records without showing credentials. The Supreme Stenographer (etcd) sits in the vault writing every law into the stone tablets with cryptographic version seals. The Matchmaker (kube-scheduler) inspects every incoming worker request and pairs it with the emptiest, best-equipped room. The Overseer (kube-controller-manager) constantly patrols the castle grounds, checking if the actual state matches the king's decreed state, sending repair crews the second anything breaks."
  },
  crashLab: {
    title: "The API Thundering Herd & Polling Disaster",
    symptom: "kube-apiserver CPU spikes to 100%, latency climbs to 30 seconds, and kubectl commands time out with 'HTTP 504 Gateway Timeout'.",
    rootCause: "Bad client scripts or controllers polling 'GET /api/v1/pods' in a tight while-loop instead of using HTTP/2 chunked streaming 'Watch' requests and local caching Informers.",
    diagnosticCommand: "kubectl top pods -n kube-system -l component=kube-apiserver"
  },
  paragraphs: [
    <p key="1">
      The Kubernetes Control Plane is not a monolithic program; it is an ensemble of 4 specialized decoupled binaries working in synchronized harmony:
    </p>,
    <ul key="2" className="list-disc pl-5 text-[15px] text-text-secondary leading-[1.8] space-y-2 mb-8">
      <li><strong>`kube-apiserver` (The Only Gateway):</strong> The central hub of the entire cluster. It validates authentication (RBAC, tokens), validates JSON schemas against OpenAPI specs, and is the <em>only component in the world</em> permitted to read or write to <code>etcd</code>.</li>
      <li><strong>`etcd` (The Source of Truth):</strong> A strongly consistent, distributed key-value store implementing the Raft consensus algorithm. Everything—from secrets to Pod statuses to Kubeflow TrainJobs—is stored here under <code>/registry/...</code>.</li>
      <li><strong>`kube-scheduler` (The Placement Engine):</strong> Watches for unassigned pods (<code>spec.nodeName == ""</code>), filters candidate nodes via predicates (filtering), and scores them via priority functions (scoring) to pick the optimal node.</li>
      <li><strong>`kube-controller-manager` (The Self-Healing Loop):</strong> Houses dozens of built-in control loops (Node Lifecycle Controller, ReplicaSet Controller, EndpointSlice Controller, Job Controller) constantly running the control loop: <code>Observe &rarr; Compare &rarr; Reconcile</code>.</li>
    </ul>
  ],
  basicExample: `# Tracing a creation request through the Control Plane:
# 1. User runs:
kubectl apply -f trainjob.yaml

# 2. kube-apiserver receives POST /apis/train.kubeflow.org/v2/trainjobs
#    -> Authenticates user (RBAC)
#    -> Runs Mutating & Validating Webhooks
#    -> Writes record to etcd with resourceVersion="10492"

# 3. Kubeflow Trainer Controller (watching apiserver via Informer)
#    -> Detects new TrainJob
#    -> Reconciles and creates Worker Pods

# 4. kube-scheduler detects Pod with nodeName=""
#    -> Filters nodes (Checks CPU, GPU, Memory, Taints)
#    -> Scores nodes
#    -> Issues a BIND request to apiserver: "Assign to k8s-worker-2"

# 5. Kubelet on k8s-worker-2 detects assigned Pod
#    -> Invokes containerd via CRI to start the workload!`,
  advancedTitle: "Optimistic Concurrency Control (OCC) with resourceVersion",
  advancedParagraphs: [
    <p key="1">
      How does Kubernetes prevent two controllers from overwriting each other when updating the same TrainJob or Pod status?
    </p>,
    <p key="2">
      Through <strong>Optimistic Concurrency Control</strong> in <code>etcd</code>. Every Kubernetes object contains a <code>metadata.resourceVersion</code> string. When updating an object, you must send back the exact <code>resourceVersion</code> you read. If another process updated it first, the API server rejects your write with <strong>HTTP 409 Conflict</strong>, forcing you to re-fetch and retry.
    </p>
  ],
  advancedExample: `# Python SDK demonstrating how Optimistic Concurrency Control is handled:
from kubernetes.client.rest import ApiException

def safe_update_trainjob_status(client, name, namespace):
    while True:
        # 1. Fetch live object with latest resourceVersion
        job = client.get_training_job(name=name, namespace=namespace)
        current_version = job.metadata.resource_version
        
        # 2. Modify state
        job.status.phase = "Running"
        
        try:
            # 3. Commit update
            return client.update_training_job_status(name=name, body=job)
        except ApiException as e:
            if e.status == 409:
                print("Concurrent update conflict detected! Re-fetching...")
                continue # Retry with new resourceVersion
            raise e`,
  spotTheBug: {
    code: `// A buggy custom controller snippet:
func (r *TrainJobReconciler) Reconcile(ctx context.Context, req ctrl.Request) (ctrl.Result, error) {
    var trainJob trainv2.TrainJob
    if err := r.Get(ctx, req.NamespacedName, &trainJob); err != nil {
        return ctrl.Result{}, client.IgnoreNotFound(err)
    }

    // Always unconditionally updating status on every single tick:
    trainJob.Status.LastReconciledTime = metav1.Now()
    r.Status().Update(ctx, &trainJob) // <-- SPOT THE RECONCILE LOOP BUG!

    return ctrl.Result{Requeue: true}, nil // Requeue immediately!
}`,
    explanation: "Infinite Reconcile Loop (Controller Thrashing): The controller updates 'LastReconciledTime' on EVERY reconciliation, which changes the object's resourceVersion and triggers an update event, which immediately calls Reconcile() again. Combined with 'Requeue: true', this creates an infinite CPU-burning loop that floods the kube-apiserver with thousands of writes per second."
  },
  quiz: {
    title: "Instant Diagnostic Check: Control Plane Internals",
    questions: [
      {
        question: "Which component in a Kubernetes cluster is the ONLY one allowed to communicate directly with the etcd database?",
        options: [
          "kube-scheduler",
          "kubelet",
          "kube-apiserver",
          "kube-controller-manager"
        ],
        correctAnswerIndex: 2,
        explanation: "kube-apiserver is the single point of entry and the only component with direct read/write access to etcd. All other components (scheduler, controllers, kubelet) communicate exclusively through the API server."
      },
      {
        question: "How does Kubernetes handle simultaneous updates to the same object without database table locks?",
        options: [
          "It uses Pessimistic Locking by freezing all cluster traffic.",
          "It uses Optimistic Concurrency Control (OCC) via metadata.resourceVersion, returning HTTP 409 Conflict if versions don't match.",
          "The last write always silently overwrites previous writes.",
          "It queues all updates into a Redis cache."
        ],
        correctAnswerIndex: 1,
        explanation: "Kubernetes uses Optimistic Concurrency Control. Each object has a resourceVersion. If the version submitted in an update doesn't match etcd's current version, an HTTP 409 Conflict error is returned, requiring the client to re-fetch and retry."
      },
      {
        question: "What is the primary role of the kube-scheduler?",
        options: [
          "To pull container images from Docker Hub.",
          "To watch for unassigned Pods (spec.nodeName == '') and bind them to the best candidate node based on filtering and scoring.",
          "To restart failed containers inside pods.",
          "To generate TLS certificates for cluster nodes."
        ],
        correctAnswerIndex: 1,
        explanation: "kube-scheduler is responsible for placement: it watches for pods with no assigned node, filters candidate nodes according to resource requests and taints, scores the remaining nodes, and binds the pod to the winning node."
      }
    ]
  }
};
