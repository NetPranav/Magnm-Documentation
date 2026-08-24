import React from 'react';

export const topicK18Content = {
  description: "The Cloud-Native Storage Engine: PersistentVolumes (PV), PersistentVolumeClaims (PVC), StorageClasses, Container Storage Interface (CSI), and ReadWriteMany for shared datasets.",
  feynmanAnalogy: {
    title: "The Landlord, The Lease Agreement & The Real Estate Agent",
    text: "Think of Storage in Kubernetes like renting an apartment: A PersistentVolume (PV) is the actual physical apartment (a 500GB SSD on AWS/NFS). The PersistentVolumeClaim (PVC) is the Tenant's Lease Application: 'I need a 2-bedroom with 100GB of space and ReadWriteMany access.' The StorageClass is the Automated Real Estate Agent: when a tenant submits a lease, the agent calls the cloud provider (CSI Driver) and dynamically builds a brand new apartment instantly!"
  },
  crashLab: {
    title: "The ReadWriteOnce Multi-Node GPU Deadlock",
    symptom: "A 4-node distributed training job starts. Worker 0 mounts the dataset successfully, but Workers 1, 2, and 3 fail with 'Multi-Attach error for volume: volume is already exclusively attached to node 1'.",
    rootCause: "The dataset PVC used 'accessModes: [ReadWriteOnce]', which locks the physical cloud disk (EBS/GPD) to a single VM. Distributed multi-node training requires 'ReadWriteMany' (NFS, CephFS, Lustre, or AWS EFS).",
    diagnosticCommand: "kubectl describe pvc <pvc-name> && kubectl get pv"
  },
  paragraphs: [
    <p key="1">
      Containers have ephemeral root filesystems: when a container crashes or restarts, all files written inside the container are permanently deleted.
    </p>,
    <p key="2">
      To persist model weights and share massive multi-terabyte datasets across nodes, Kubernetes provides the <strong>PV/PVC Storage Model</strong>:
    </p>,
    <ul key="3" className="list-disc pl-5 text-[15px] text-text-secondary leading-[1.8] space-y-2 mb-8">
      <li><strong>PersistentVolume (PV):</strong> The actual storage volume provisioned in the cluster (e.g. an NFS share, AWS EBS volume, or local NVMe drive).</li>
      <li><strong>PersistentVolumeClaim (PVC):</strong> A developer's request for storage. Decouples the developer from underlying cloud infrastructure details.</li>
      <li><strong>StorageClass & CSI Drivers:</strong> Implements <strong>Dynamic Provisioning</strong>. When a developer submits a PVC, the Container Storage Interface (CSI) driver talks to the cloud API and provisions the disk on-the-fly.</li>
      <li><strong>Access Modes:</strong>
        <br />- <strong>ReadWriteOnce (RWO):</strong> Can be mounted for read-write by exactly ONE single node.
        <br />- <strong>ReadOnlyMany (ROX):</strong> Can be mounted read-only by MANY nodes simultaneously.
        <br />- <strong>ReadWriteMany (RWX):</strong> Can be mounted for read-write by MANY nodes simultaneously (essential for shared distributed AI datasets!).
      </li>
    </ul>
  ],
  basicExample: `apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: shared-dataset-pvc
  namespace: kubeflow
spec:
  accessModes:
  - ReadWriteMany # Allows all 4 GPU worker nodes to mount simultaneously!
  storageClassName: efs-sc # Amazon EFS or NFS storage class
  resources:
    requests:
      storage: 500Gi`,
  advancedTitle: "Distributed Data Caching in Kubeflow Trainer v2",
  advancedParagraphs: [
    <p key="1">
      In large-scale AI training, streaming gigabytes of image or text tokens from cloud object storage (S3/GCS) over the internet can starve GPUs of compute.
    </p>,
    <p key="2">
      Kubeflow Trainer v2 introduces <strong>Distributed Data Cache</strong> integration: datasets are pre-cached onto high-speed local NVMe storage on worker nodes and exposed via shared PVCs:
    </p>
  ],
  advancedExample: `apiVersion: train.kubeflow.org/v2
kind: TrainJob
metadata:
  name: cached-llama-training
spec:
  dataset:
    storageUri: "s3://my-bucket/alpaca-dataset"
  trainer:
    template:
      spec:
        containers:
        - name: trainer
          volumeMounts:
          - name: dataset-vol
            mountPath: /data
        volumes:
        - name: dataset-vol
          persistentVolumeClaim:
            claimName: shared-dataset-pvc`,
  spotTheBug: {
    code: `apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: distributed-training-data
spec:
  accessModes:
  - ReadWriteOnce # <-- SPOT THE MULTI-NODE TRAINING BUG!
  resources:
    requests:
      storage: 100Gi`,
    explanation: "ReadWriteOnce Access Mode Conflict: In a multi-node distributed training job (e.g. 4 worker pods on 4 different physical machines), setting accessModes to 'ReadWriteOnce' causes cloud volume controllers to reject mounting the disk on workers 1, 2, and 3, causing them to hang in 'ContainerCreating' forever with Multi-Attach errors."
  },
  quiz: {
    title: "Instant Diagnostic Check: Storage Engine",
    questions: [
      {
        question: "Which access mode is REQUIRED if 4 distributed GPU training workers running on 4 different physical nodes must simultaneously read and write to the same shared dataset volume?",
        options: [
          "ReadWriteOnce (RWO)",
          "ReadWriteMany (RWX)",
          "ReadOnlyOnce (ROO)",
          "WriteOnlyMany (WOM)"
        ],
        correctAnswerIndex: 1,
        explanation: "ReadWriteMany (RWX) allows the volume to be mounted simultaneously by multiple nodes for read and write operations, making it essential for shared distributed dataset access."
      },
      {
        question: "What is the role of a StorageClass in Kubernetes?",
        options: [
          "To clean up memory leaks in Python.",
          "To enable dynamic provisioning, allowing Kubernetes to automatically create cloud disks (PVs) on-demand when a PVC is created.",
          "To compress video files.",
          "To encrypt network packets."
        ],
        correctAnswerIndex: 1,
        explanation: "StorageClasses define the provisioner (CSI driver) and parameters for dynamic volume provisioning, automatically creating PersistentVolumes when PVCs are requested."
      },
      {
        question: "What happens to data inside an 'emptyDir' volume when a Pod is deleted?",
        options: [
          "The data is permanently deleted along with the Pod lifecycle.",
          "The data is backed up to S3 automatically.",
          "The data is emailed to the admin.",
          "The data is moved to etcd."
        ],
        correctAnswerIndex: 0,
        explanation: "emptyDir volumes are ephemeral and tied directly to the Pod's lifecycle. When the Pod is deleted from the node, the emptyDir data is permanently erased."
      }
    ]
  }
};
