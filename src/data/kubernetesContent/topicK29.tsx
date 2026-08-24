import React from 'react';

export const topicK29Content = {
  description: "Bridging LLMs to Kubernetes: The Kubeflow MCP Server (kubeflow/mcp-server), FastMCP architecture, 23 tool contracts, RBAC personas, and confirm-before-mutate safety airlocks.",
  feynmanAnalogy: {
    title: "The Diplomatic Interpreter & The Security Airlock",
    text: "LLMs (Claude, Cursor, AI agents) speak in natural language ideas ('Fine-tune Gemma-2B on Alpaca'). Kubernetes speaks in rigid JSON schemas and YAML manifests. The Kubeflow MCP Server is the Diplomatic Interpreter: it converts natural language requests into structured tool calls. Crucially, it includes a Security Airlock (Confirmation Gate): whenever the AI agent asks to create, delete, or mutate a training job, the server returns a preview with 'confirmed=False'. Only when the human confirms does it execute the mutation."
  },
  crashLab: {
    title: "The Unvalidated Resource Name Injection (Issue #162 & #164)",
    symptom: "An AI agent passes an invalid Kubernetes name like 'My Job' or 'TRAIN_JOB!' to discovery or monitoring tools, causing raw SDK stack traces instead of a structured error.",
    rootCause: "The MCP tool did not validate the input name against RFC 1123 DNS subdomain standards before calling the SDK. Using 'validate_k8s_name()' at the tool boundary returns a clean VALIDATION_ERROR response instantly.",
    diagnosticCommand: "pytest kubeflow_mcp/trainer/api/discovery_test.py"
  },
  paragraphs: [
    <p key="1">
      <strong>Kubeflow MCP Server (`kubeflow/mcp-server`)</strong> implements the <strong>Model Context Protocol (MCP)</strong> using <code>FastMCP</code> to empower AI agents with safe, contextual access to Kubernetes ML infrastructure.
    </p>,
    <p key="2">
      Core architectural features of the Kubeflow MCP Server:
    </p>,
    <ul key="3" className="list-disc pl-5 text-[15px] text-text-secondary leading-[1.8] space-y-2 mb-8">
      <li><strong>23 Specialized Tools:</strong> Organized across 7 workflow phases: Planning, Discovery, Training, Monitoring, Lifecycle, Platform, and Health.</li>
      <li><strong>Multiple Transport Protocols:</strong> Supports <code>stdio</code> (for local IDE agents like Cursor and Claude Code) as well as <strong>Streamable HTTP</strong> and <strong>SSE</strong> (for remote in-cluster agents).</li>
      <li><strong>Granular RBAC Personas:</strong> <code>readonly</code> (safe discovery/inspection), <code>data-scientist</code> (job submission/monitoring), <code>ml-engineer</code> (cluster tuning), and <code>platform-admin</code> (CRD/runtime management).</li>
      <li><strong>Confirmation Gates (`confirmed=False` Preview):</strong> Mutating tools (like <code>fine_tune</code>, <code>delete_training_job</code>, <code>update_training_job</code>) generate a structured preview first, preventing accidental destructive actions.</li>
      <li><strong>Token-Efficient Discovery:</strong> Supports <code>--mode progressive</code> (meta-tools reducing token overhead by ~85%) and OpenTelemetry distributed tracing.</li>
    </ul>
  ],
  basicExample: `# Running the Kubeflow MCP Server locally:
uv run kubeflow-mcp serve \
  --clients trainer \
  --persona data-scientist \
  --transport stdio \
  --no-banner

# Checking registered MCP tools:
uv run kubeflow-mcp status
# Version: 0.1.1
# Available clients: trainer (21 tools)`,
  advancedTitle: "Full End-to-End AI Agent Fine-Tuning Workflow",
  advancedParagraphs: [
    <p key="1">
      How an AI agent uses the Kubeflow MCP Server to execute natural language fine-tuning safely:
    </p>
  ],
  advancedExample: `# Natural Language Prompt: "Fine-tune Gemma-2B on Alpaca"

# 1. Agent calls check_compatibility() -> K8s 1.29, Trainer v2 CRD Verified!
# 2. Agent calls get_cluster_resources() -> 4x NVIDIA A100 GPUs available
# 3. Agent calls estimate_resources("google/gemma-2b") -> ~16GB VRAM needed
# 4. Agent calls fine_tune(..., confirmed=False) -> Returns PREVIEW config!
# 5. Human confirms -> Agent calls fine_tune(..., confirmed=True) -> Job Created!
# 6. Agent calls get_training_logs(name="train-gemma-abc") -> Streams progress!`,
  spotTheBug: {
    code: `# A mutating MCP tool call:
fine_tune(
    model="google/gemma-2b",
    dataset="tatsu-lab/alpaca",
    runtime="torchtune-gemma-2b",
    confirmed=False # <-- Preview mode active
)
# Result: Generates preview JSON config. Does NOT create a job in the cluster!`,
    explanation: "Confirmation Gate Safety: When 'confirmed=False' (the default), mutating MCP tools return a preview representation of the configuration. The actual Kubernetes TrainJob is only created when the client explicitly invokes the tool with 'confirmed=True'."
  },
  quiz: {
    title: "Instant Diagnostic Check: Kubeflow MCP Server",
    questions: [
      {
        question: "Why do mutating tools in the Kubeflow MCP Server require 'confirmed=True' before creating or deleting workloads?",
        options: [
          "To slow down the server.",
          "To provide a safety airlock: allowing AI agents to generate and preview configurations for human review before making real changes to the cluster.",
          "Because Kubernetes doesn't support writing data.",
          "To test internet connection."
        ],
        correctAnswerIndex: 1,
        explanation: "Confirmation gates protect production infrastructure by ensuring mutating actions return a safe preview first, requiring explicit confirmation before applying changes."
      },
      {
        question: "Which transport protocols are supported by the Kubeflow MCP Server?",
        options: [
          "Bluetooth only",
          "stdio (local pipes), Streamable HTTP, and Server-Sent Events (SSE)",
          "FTP and Telnet",
          "SMTP"
        ],
        correctAnswerIndex: 1,
        explanation: "The MCP server supports stdio for local IDE desktop agents (Cursor, Claude) as well as HTTP and SSE for remote in-cluster agent services."
      },
      {
        question: "What is the purpose of the 'readonly' persona in Kubeflow MCP Server?",
        options: [
          "It restricts the AI agent to read-only discovery, planning, and monitoring tools, preventing any mutation or deletion of cluster workloads.",
          "It makes the screen black and white.",
          "It disables logging.",
          "It deletes all models."
        ],
        correctAnswerIndex: 0,
        explanation: "The readonly persona provides least-privilege security by exposing only inspection, diagnostic, and monitoring tools without any mutating capabilities."
      }
    ]
  }
};
