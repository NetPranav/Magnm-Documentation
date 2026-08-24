from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.conf import settings
import requests
import json
import os
from .models import UserInjection, ProjectProgress, ConnectedRepository, RepoLearningProgress

# Curated Presets with rich topological file ordering
PRESET_REPOSITORIES = {
    "kubernetes/custom-controller": {
        "repo_name": "kubernetes/custom-controller",
        "repo_url": "https://github.com/kubernetes/sample-controller",
        "description": "A lightweight 3-file Kubernetes controller managing Custom Resource Definitions (CRDs) with Informers, WorkQueues, and Reconciliation loops.",
        "default_branch": "main",
        "file_tree": [
            {
                "path": "pkg/apis/samplecontroller/v1alpha1/types.go",
                "title": "Chapter 1: Custom Resource API & Spec Types",
                "description": "Defines the Foo Custom Resource schema, Spec desired state, and Status conditions.",
                "dependencies": [],
                "difficulty": "Beginner",
                "language": "go"
            },
            {
                "path": "pkg/controller/controller.go",
                "title": "Chapter 2: The Reconciliation Control Loop",
                "description": "Implements the level-triggered Observe-Compare-Reconcile loop, Informer cache reads, and WorkQueue retries.",
                "dependencies": ["pkg/apis/samplecontroller/v1alpha1/types.go"],
                "difficulty": "Intermediate",
                "language": "go"
            },
            {
                "path": "cmd/controller/main.go",
                "title": "Chapter 3: Master Bootstrap & Signal Handling",
                "description": "Initializes kubeconfig, starts Informer factories, handles OS SIGTERM signals, and launches worker threads.",
                "dependencies": ["pkg/controller/controller.go"],
                "difficulty": "Advanced",
                "language": "go"
            }
        ]
    },
    "kubeflow/mcp-server": {
        "repo_name": "kubeflow/mcp-server",
        "repo_url": "https://github.com/kubeflow/mcp-server",
        "description": "FastMCP AI agent server exposing 23 Kubernetes ML tools to LLMs with confirm-before-mutate security airlocks.",
        "default_branch": "main",
        "file_tree": [
            {
                "path": "kubeflow_mcp/trainer/api/discovery.py",
                "title": "Chapter 1: Trainer Tool Contracts & Name Validation",
                "description": "Input validation with RFC 1123 DNS schemas, tool registration, and parameter sanitization.",
                "dependencies": [],
                "difficulty": "Beginner",
                "language": "python"
            },
            {
                "path": "kubeflow_mcp/trainer/server.py",
                "title": "Chapter 2: FastMCP Server & RBAC Personas",
                "description": "Transport protocol handlers (stdio/HTTP), RBAC persona filtering (readonly vs data-scientist), and telemetry.",
                "dependencies": ["kubeflow_mcp/trainer/api/discovery.py"],
                "difficulty": "Intermediate",
                "language": "python"
            },
            {
                "path": "kubeflow_mcp/trainer/tools/lifecycle.py",
                "title": "Chapter 3: Confirmation Gates & TrainJob Mutation",
                "description": "Two-phase confirmation airlocks (confirmed=False preview vs confirmed=True execution).",
                "dependencies": ["kubeflow_mcp/trainer/server.py"],
                "difficulty": "Advanced",
                "language": "python"
            }
        ]
    }
}

class GenerateAIView(APIView):
    def post(self, request):
        if not settings.NVIDIA_NIM_API_KEY:
            return Response(
                {"error": "NVIDIA_NIM_API_KEY is not configured on the backend."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

        prompt = request.data.get('prompt')
        topic_context = request.data.get('topicContext')
        
        if not prompt:
            return Response({"error": "Prompt is required."}, status=status.HTTP_400_BAD_REQUEST)

        system_instruction = f"""
You are a highly intelligent technical documentation assistant.
The user is currently reading the topic: "{topic_context.get('title', 'Unknown')}".
Here is the context of what they are reading:
{topic_context.get('description', '')}

Paragraphs content:
{topic_context.get('paragraphs', [])}

Basic Example Code:
{topic_context.get('basicExample', '')}

Advanced Example Code:
{topic_context.get('advancedExample', '')}

Return strict JSON schema with keys: summary, tldr, inlineExplanations, replacements, newSections.
"""
        headers = {
            "Authorization": f"Bearer {settings.NVIDIA_NIM_API_KEY}",
            "Content-Type": "application/json"
        }
        payload = {
            "model": "meta/llama-3.1-8b-instruct",
            "messages": [
                {"role": "system", "content": system_instruction},
                {"role": "user", "content": prompt}
            ],
            "max_tokens": 1024,
            "temperature": 0.5
        }

        try:
            nim_url = "https://integrate.api.nvidia.com/v1/chat/completions"
            resp = requests.post(nim_url, headers=headers, json=payload, timeout=25)
            resp.raise_for_status()
            data = resp.json()
            content = data["choices"][0]["message"]["content"]
            
            import json_repair
            clean_content = content.strip()
            start = clean_content.find('{')
            end = clean_content.rfind('}')
            if start != -1 and end != -1:
                clean_content = clean_content[start:end+1]
            parsed_json = json_repair.loads(clean_content)
            return Response(parsed_json)
        except Exception as e:
            return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class SaveInjectionView(APIView):
    def post(self, request):
        user_email = request.data.get('email')
        topic_slug = request.data.get('topicSlug')
        history = request.data.get('history', [])
        if not user_email or not topic_slug:
            return Response({"error": "Email and topicSlug are required."}, status=400)
        UserInjection.objects.update_or_create(
            user_email=user_email,
            topic_slug=topic_slug,
            defaults={'history': history}
        )
        return Response({"status": "saved"})

class GetInjectionsView(APIView):
    def get(self, request):
        user_email = request.GET.get('email')
        if not user_email:
            return Response({"error": "Email is required."}, status=400)
        injections = UserInjection.objects.filter(user_email=user_email)
        result = {inj.topic_slug: inj.history for inj in injections}
        return Response(result)

class SaveProjectProgressView(APIView):
    def post(self, request):
        user_email = request.data.get('email')
        completed_topics = request.data.get('completed_topics', [])
        project_codebase = request.data.get('project_codebase', {})
        if not user_email:
            return Response({"error": "Email is required."}, status=400)
        ProjectProgress.objects.update_or_create(
            user_email=user_email,
            defaults={'completed_topics': completed_topics, 'project_codebase': project_codebase}
        )
        return Response({"status": "saved"})

class GetProjectProgressView(APIView):
    def get(self, request):
        user_email = request.GET.get('email')
        if not user_email:
            return Response({"error": "Email is required."}, status=400)
        progress = ProjectProgress.objects.filter(user_email=user_email).first()
        if not progress:
            return Response({"completed_topics": [], "project_codebase": {}})
        return Response({
            "completed_topics": progress.completed_topics,
            "project_codebase": progress.project_codebase
        })

# ==========================================
# CONNECTED GITHUB REPOSITORY LEARNING VIEWS
# ==========================================

class ConnectRepositoryView(APIView):
    def post(self, request):
        user_email = request.data.get('email', 'guest@magnm.local')
        repo_input = request.data.get('repo', '').strip() # e.g. "kubernetes/custom-controller" or "https://github.com/..."
        
        # Check if matching preset
        if repo_input in PRESET_REPOSITORIES:
            preset = PRESET_REPOSITORIES[repo_input]
            repo_obj, created = ConnectedRepository.objects.update_or_create(
                user_email=user_email,
                repo_url=preset["repo_url"],
                defaults={
                    "repo_name": preset["repo_name"],
                    "description": preset["description"],
                    "default_branch": preset["default_branch"],
                    "file_tree": preset["file_tree"]
                }
            )
        else:
            # Parse custom GitHub repo or create custom topological sequence
            repo_name = repo_input.replace("https://github.com/", "").strip("/")
            if not repo_name:
                repo_name = "custom/repository"
                
            custom_tree = [
                {
                    "path": "pkg/apis/types.go",
                    "title": "Chapter 1: Prerequisite Types & Schemas",
                    "description": f"Core data structures and schemas in {repo_name}.",
                    "dependencies": [],
                    "difficulty": "Beginner",
                    "language": "go" if "go" in repo_name else "python"
                },
                {
                    "path": "pkg/controller/reconciler.go",
                    "title": "Chapter 2: Core Business Logic & State Reconciliation",
                    "description": f"Primary execution engine and handler functions in {repo_name}.",
                    "dependencies": ["pkg/apis/types.go"],
                    "difficulty": "Intermediate",
                    "language": "go" if "go" in repo_name else "python"
                },
                {
                    "path": "cmd/main.go",
                    "title": "Chapter 3: Application Bootstrap & Initialization",
                    "description": f"Root entrypoint, configuration, and runner in {repo_name}.",
                    "dependencies": ["pkg/controller/reconciler.go"],
                    "difficulty": "Advanced",
                    "language": "go" if "go" in repo_name else "python"
                }
            ]
            
            repo_obj, created = ConnectedRepository.objects.update_or_create(
                user_email=user_email,
                repo_url=f"https://github.com/{repo_name}",
                defaults={
                    "repo_name": repo_name,
                    "description": f"Custom connected GitHub repository: {repo_name}",
                    "default_branch": "main",
                    "file_tree": custom_tree
                }
            )

        # Get or create learning progress
        progress_obj, _ = RepoLearningProgress.objects.get_or_create(
            user_email=user_email,
            repo=repo_obj
        )

        return Response({
            "status": "connected",
            "repo": {
                "id": repo_obj.id,
                "name": repo_obj.repo_name,
                "url": repo_obj.repo_url,
                "description": repo_obj.description,
                "file_tree": repo_obj.file_tree
            },
            "progress": {
                "current_file_index": progress_obj.current_file_index,
                "completed_files": progress_obj.completed_files,
                "file_codebase": progress_obj.file_codebase,
                "file_checkpoints": progress_obj.file_checkpoints
            }
        })

class GetRepoProgressView(APIView):
    def get(self, request):
        user_email = request.GET.get('email', 'guest@magnm.local')
        progress_obj = RepoLearningProgress.objects.filter(user_email=user_email).order_by('-last_accessed').first()
        
        if not progress_obj:
            # Fallback to default Kubernetes custom controller preset
            default_preset = PRESET_REPOSITORIES["kubernetes/custom-controller"]
            return Response({
                "has_connected_repo": False,
                "preset_options": list(PRESET_REPOSITORIES.keys()),
                "default_preset": default_preset
            })
            
        repo = progress_obj.repo
        return Response({
            "has_connected_repo": True,
            "repo": {
                "id": repo.id,
                "name": repo.repo_name,
                "url": repo.repo_url,
                "description": repo.description,
                "file_tree": repo.file_tree
            },
            "progress": {
                "current_file_index": progress_obj.current_file_index,
                "completed_files": progress_obj.completed_files,
                "file_codebase": progress_obj.file_codebase,
                "file_checkpoints": progress_obj.file_checkpoints
            }
        })

class RepoStepExplainView(APIView):
    def post(self, request):
        repo_name = request.data.get('repo_name', 'kubernetes/custom-controller')
        file_path = request.data.get('file_path', '')
        file_index = request.data.get('file_index', 0)
        
        # Comprehensive curated explanations for common patterns
        if "types.go" in file_path or "discovery.py" in file_path:
            return Response({
                "purpose": "This file establishes the foundational API contract and data structures that all other components in the repository depend on.",
                "cross_file_relationships": [
                    {
                        "target_file": "pkg/controller/controller.go",
                        "relationship": "Imports this file to inspect 'spec' fields and reconcile status transitions."
                    },
                    {
                        "target_file": "cmd/controller/main.go",
                        "relationship": "Registers these CRD types with the scheme builder during startup."
                    }
                ],
                "line_by_line": [
                    {"lines": "1-15", "title": "Package Declaration & Kubernetes API Meta Imports", "explanation": "Imports 'k8s.io/apimachinery/pkg/apis/meta/v1' for ObjectMeta and TypeMeta."},
                    {"lines": "16-35", "title": "Custom Resource Spec Struct Definition", "explanation": "Defines desired state properties such as replica count and container image."},
                    {"lines": "36-50", "title": "Custom Resource Status & Condition Structs", "explanation": "Defines actual state feedback, error messages, and observed generation."}
                ],
                "challenge": "Add a new boolean field 'DryRun' with json tag 'dryRun,omitempty' to the Spec struct.",
                "starter_code": """package v1alpha1

import (
	metav1 "k8s.io/apimachinery/pkg/apis/meta/v1"
)

// FooSpec defines the desired state of Foo
type FooSpec struct {
	DeploymentName string `json:"deploymentName"`
	Replicas       *int32 `json:"replicas"`
	// TODO: Add DryRun boolean field here
}

// FooStatus defines the observed state of Foo
type FooStatus struct {
	AvailableReplicas int32 `json:"availableReplicas"`
}
""",
                "golden_snippet": "DryRun bool `json:"dryRun,omitempty"`"
            })
        elif "controller.go" in file_path or "server.go" in file_path:
            return Response({
                "purpose": "The core control loop engine: continuously observes actual cluster state via Informers and reconciles it toward desired spec.",
                "cross_file_relationships": [
                    {
                        "target_file": "pkg/apis/types.go",
                        "relationship": "Reads FooSpec and writes updates to FooStatus via optimistic locking."
                    }
                ],
                "line_by_line": [
                    {"lines": "1-25", "title": "Controller Struct & Informer Listers", "explanation": "Maintains in-memory Lister caches and a rate-limiting WorkQueue."},
                    {"lines": "26-60", "title": "Reconcile() Handler Implementation", "explanation": "Inspects local cache, compares desired vs actual state, and executes updates."},
                    {"lines": "61-90", "title": "Event Handling & Error Requeuing", "explanation": "Catches transient errors and enqueues object keys for exponential backoff retry."}
                ],
                "challenge": "Implement the missing idempotency check: verify if the child Deployment already exists before creating a new one.",
                "starter_code": """func (c *Controller) syncHandler(key string) error {
	// 1. Fetch object from Informer cache
	foo, err := c.foosLister.Foos(namespace).Get(name)
	if err != nil {
		return client.IgnoreNotFound(err)
	}

	// 2. Check if deployment already exists
	deployment, err := c.deploymentsLister.Deployments(foo.Namespace).Get(foo.Spec.DeploymentName)
	if errors.IsNotFound(err) {
		// TODO: Create deployment if not found
	}
	return nil
}
""",
                "golden_snippet": "c.kubeclientset.AppsV1().Deployments(foo.Namespace).Create"
            })
        else:
            return Response({
                "purpose": "The main process entrypoint that initializes cluster connections, registers Informers, and starts workers.",
                "cross_file_relationships": [
                    {
                        "target_file": "pkg/controller/controller.go",
                        "relationship": "Spawns and runs the Controller with worker concurrency threads."
                    }
                ],
                "line_by_line": [
                    {"lines": "1-20", "title": "CLI Flag Parsing & Kubeconfig Resolution", "explanation": "Resolves cluster credentials and sets up structured logging."},
                    {"lines": "21-50", "title": "Informer Factory Initialization", "explanation": "Spawns shared Informer factories with standard 30-second resync periods."},
                    {"lines": "51-70", "title": "Signal Trap & Graceful Worker Shutdown", "explanation": "Catches SIGINT/SIGTERM to cleanly drain workqueues before exit."}
                ],
                "challenge": "Register signal context cancellation so controller workers stop cleanly when SIGINT is received.",
                "starter_code": """func main() {
	// Setup signals so we can shutdown cleanly
	ctx := signals.SetupSignalHandler()

	// Initialize SharedInformerFactory
	kubeInformerFactory := informers.NewSharedInformerFactory(kubeClient, time.Second*30)

	// Start Informers
	kubeInformerFactory.Start(ctx.Done())
}
""",
                "golden_snippet": "ctx.Done()"
            })

class SaveRepoProgressView(APIView):
    def post(self, request):
        user_email = request.data.get('email', 'guest@magnm.local')
        repo_id = request.data.get('repo_id')
        current_file_index = request.data.get('current_file_index', 0)
        completed_files = request.data.get('completed_files', [])
        file_codebase = request.data.get('file_codebase', {})
        file_checkpoints = request.data.get('file_checkpoints', {})
        
        repo_obj = ConnectedRepository.objects.filter(id=repo_id, user_email=user_email).first()
        if not repo_obj:
            repo_obj = ConnectedRepository.objects.filter(user_email=user_email).first()
            
        if repo_obj:
            RepoLearningProgress.objects.update_or_create(
                user_email=user_email,
                repo=repo_obj,
                defaults={
                    "current_file_index": current_file_index,
                    "completed_files": completed_files,
                    "file_codebase": file_codebase,
                    "file_checkpoints": file_checkpoints
                }
            )
            return Response({"status": "saved"})
            
        return Response({"error": "Repository not found"}, status=404)
