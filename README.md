<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme-header-dark.svg">
  <img src="docs/assets/readme-header-light.svg" width="440" height="108" alt="Fabric">
</picture>

**Repository-Bound Autonomous Software Engineering Runtime**

*Wrap any coding model in isolated Git worktrees, a zero-embedding Context Compiler, deterministic verification gates, and a human-ready Review Packet.*

[![Go 1.27+](https://img.shields.io/badge/Go-1.27%2B-00ADD8?logo=go&logoColor=white)](go.mod)
[![Rust RI](https://img.shields.io/badge/Rust-fabric--ri-DEA584?logo=rust&logoColor=white)](crates/ri)
[![CI](https://github.com/iancuuandrei/Fabric/actions/workflows/ci.yml/badge.svg)](https://github.com/iancuuandrei/Fabric/actions/workflows/ci.yml)
[![Native Skills](https://img.shields.io/badge/Native%20Skills-32-2ea44f)](docs/guides/procedures.md)
[![MCP Server](https://img.shields.io/badge/MCP-18%20Tools-0969da)](docs/guides/api-and-mcp.md)
[![License: Apache 2.0](https://img.shields.io/badge/License-Apache%202.0-blue.svg)](LICENSE)

<p>
  <a href="#quickstart"><strong>Quickstart</strong></a> &nbsp;&middot;&nbsp;
  <a href="#architecture"><strong>Architecture</strong></a> &nbsp;&middot;&nbsp;
  <a href="#choose-a-workflow"><strong>Workflows</strong></a> &nbsp;&middot;&nbsp;
  <a href="docs/guides/context-and-codegraph.md"><strong>Context Compiler</strong></a> &nbsp;&middot;&nbsp;
  <a href="docs/guides/api-and-mcp.md"><strong>Mission Control &amp; MCP</strong></a> &nbsp;&middot;&nbsp;
  <a href="docs/README.md"><strong>Documentation</strong></a>
</p>

</div>

---

## Overview

Unconstrained chat loops with raw shell access are fast to demo and risky to merge. They burn context on irrelevant files, drift outside the task scope, skip edge-case tests, and hand reviewers an unexplained diff with no cost or blast-radius accounting.

**Fabric** solves this by putting **deterministic engineering controls** around whichever coding model you already use — Claude, GPT/Codex, OpenCode, Ollama, vLLM, or any ACP stdio agent:

1. **Zero-embedding context that respects token budgets:** Compiles a deterministic **Context Pack** from a multi-language Code & Javadoc Spec Knowledge Graph (4-signal RRF: seeds + BM25 + Personalized PageRank + graph hops + Git co-change), packed from full source (`L3_BODY`) down to spec cards (`L2_SPEC`), outlines (`L1_OUTLINE`), and pointers (`L0_POINTER`).
2. **Isolated, reversible execution:** Runs every coding episode inside a dedicated Git worktree with capability boundaries (`CapScope`), automatic pre-edit Git snapshot refs (`fabric rewind`), inline AST/`go vet` diagnostics after every edit, and hard USD/token circuit breakers.
3. **Human-ready proof before anything touches your branch:** Gates every candidate with native tests in a secret-scrubbed sandbox, diff-scoped mutation auditing, diff hygiene checks, and multi-lens precision review — then renders a **Structured Review Packet** (blast radius, test receipts, skills used, exact spend) before you run `fabric apply`.

---

## Architecture

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/architecture-dark.svg">
    <img src="docs/assets/architecture-light.svg" alt="Fabric architecture: Inputs and Context Compiler, Isolated Worktree Agent Loop and Deterministic Gates, and Human-Ready Outputs" width="100%">
  </picture>
</p>

For control-flow details, trust boundaries, and package ownership, see [`docs/architecture/system.md`](docs/architecture/system.md) and [`docs/security/trust-boundary.md`](docs/security/trust-boundary.md).

---

## What's in `v2.0.1`

- **Zero-Embedding Multi-Resolution Context Compiler** (`fabric context` / `compile_context` / `POST /v1/context` / `fabric_context`): Deterministic 4-signal RRF (`SEED` + stopword-filtered `BM25` + `PersonalizedRank` + `--hops` BFS + bounded Git co-change) with SHA-256 caching (`.harness/cache/context/graph-v1.json`) and KV-cache-invariant Markdown output ([`internal/contextcompiler`](internal/contextcompiler)).
- **Function-Level Javadoc Spec & Behavioral Graph** (`fabric graph --spec` / `GET /v1/graph/spec`): Extracts Javadoc/JSDoc `@param`, `@returns`, `@throws`, `@see`, `@deprecated`, GoDoc, Python Google/Sphinx, and Rustdoc contracts alongside static `@effects` (`returns_error`, `uses_locks`, `spawns_async`, `io_http`, `io_exec`) and typed `CALLS`, `USES_TYPE`, `TESTS`, `DOCUMENTS`, and `REFERENCES` edges across Go, TS/JS, Python, Rust, Java, and C# ([`internal/codegraph`](internal/codegraph)).
- **32 Stage-Aware Native Skills & Default Precision Review:** Automatically activates embedded SWE skills across `discover → implement → repair → verify → review`, enforces pre-completion diff hygiene, and records `skills_used` and `hygiene_notes` directly into every `ReviewPacket` ([`internal/agentloop`](internal/agentloop)).

---

## Choose a Workflow

| Workflow | Command / Surface | What It Does |
| :--- | :--- | :--- |
| **Isolated Agent Loop** | `fabric agent [--resume ID]` | Runs a worktree-isolated coding loop with inline edit diagnostics, turn-by-turn durable resume, live steering, Epoch Observation Masking, and `CapScope` boundaries. |
| **Context Pack & Spec Graph** | `fabric context` / `fabric graph --spec` | Compiles ranked `L3 → L0` context packs, inspects function contracts and static `@effects`, highlights `UntestedSymbols`, and traces multi-hop blast radius (`--impact`). |
| **32 Native SWE Skills** | `fabric skills list` | Browses or overrides stage-matched engineering skills (`.agents/skills/`) covering debugging, TDD, blast-radius checks, security audits, and code review. |
| **Cross-Model Tournaments** | `fabric tournament --models ...` | Runs parallel isolated contenders and picks the Pareto-optimal patch (`READY` → mutation kill % → minimal diff churn → lowest USD spend). |
| **Rewind & Safe Apply** | `fabric rewind` / `fabric apply` | Rolls back to any automatic pre-edit Git snapshot ref and validates patches via `--dry-run` before creating a clean branch — never dirtying `.git/index`. |
| **Mutation & Budget Gates** | `fabric mutate` / `fabric.toml` | Runs diff-scoped mutation audits on production code, enforces hard `max_usd` / `max_tokens` limits, scrubs subprocess secrets, and supports Docker/Podman isolation. |
| **Trackers & Chat Alerts** | `fabric ticket` / `issue` / `pr` / `notify` | Launches isolated runs from Jira, Linear, GitLab, or GitHub tickets, opens PRs with Review Packets, and posts status alerts to Slack, Discord, Teams, or signed webhooks. |
| **Mission Control, API & MCP** | `fabric serve` / `fabric mcp` / `pkg/fabric` | Serves a strict-CSP Web Kanban + live SSE stream + OpenAPI 3.1 + signed webhooks, an 18-tool stdio MCP server, and an embeddable Go SDK. |

---

## Quickstart

Requires **Git 2.35+**, **Go 1.27+**, and at least one model runtime (Claude Code CLI, Codex CLI, OpenCode, Ollama/vLLM, or an `ANTHROPIC_API_KEY` / `OPENAI_API_KEY`). Rust (`cargo`) is optional for the `fabric-ri` indexer.

### 1. Build the Binaries

```bash
git clone https://github.com/iancuuandrei/Fabric.git
cd Fabric

go build -trimpath -o bin/fabric ./cmd/fabric      # Windows: -o bin/fabric.exe
cargo build --release --bin fabric-ri              # optional Rust repository intelligence
```

### 2. Run Your First Guarded Task

Inside any committed Git repository:

```bash
# 1. Auto-detect installed model runtimes & project test runner
fabric init --auto
fabric doctor --human

# 2. Compile a zero-embedding Spec Pack or inspect a symbol's contract & blast radius
fabric context --spec-only "Fix timeout race condition"
fabric graph --spec VerifyHMACSHA256

# 3. Run an isolated coding episode with a $1.50 spend cap and diff-scoped mutation audit
fabric agent --max-usd 1.50 --mutate "Fix timeout race condition and add regression tests"

# 4. Inspect the Structured Review Packet, rewind if needed, or apply cleanly to a branch
fabric packet
fabric apply --dry-run
fabric apply --branch fabric/fix-timeout

# 5. Launch Mission Control Web UI + HTTP/SSE API + OpenAPI 3.1
fabric serve --addr 127.0.0.1:7420
```

See [`docs/guides/quickstart.md`](docs/guides/quickstart.md) for backend selection flags (`--claude`, `--api`, local Ollama), resume-after-budget-cap workflows, and troubleshooting.

---

## Documentation

Start with the guide matched to what you want to do right now:

- **[5-Minute Quickstart](docs/guides/quickstart.md)** — Install, initialize a repo, run your first guarded episode, and apply the verified patch.
- **[Context Compiler, Spec Graph & Skills](docs/guides/context-and-codegraph.md)** — Walkthrough of zero-embedding 4-signal ranking, Javadoc Spec Cards, multi-resolution packing, and native skill stages.
- **[Production Agent Runtime](docs/guides/production-agent-runtime.md)** — Daily-driver handbook for `agent`, `tournament`, `graph`, `context`, `memory`, `skills`, `issue`/`pr`, `bench`, and `fabric.toml`.
- **[Engineering Integrations](docs/guides/integrations.md)** — Wire Jira Cloud/DC, Linear, GitLab, GitHub, Slack, Discord, Microsoft Teams, and HMAC-signed webhooks.
- **[Mission Control, REST/SSE API & MCP](docs/guides/api-and-mcp.md)** — Web Kanban workflows, `curl`/SSE/OpenAPI 3.1 examples, 18-tool MCP setup, and Go SDK usage.
- **[System Architecture](docs/architecture/system.md)** & **[Security Trust Boundary](docs/security/trust-boundary.md)** — Control flow, write isolation, secret scrubbing, and capability enforcement.
- **[Documentation Hub](docs/README.md)** — Complete repo map, ADRs, normative specs, classic v1 controller internals, evaluation ledger, and **[CLI Reference](docs/reference/cli.md)**.
- **[Harness Engineering Research](docs/research/harness-best-practices-2026.md)** — 2025–2026 arXiv findings and donor mechanisms shipped in Fabric.

---

## Repository Structure

```text
Fabric/
├── cmd/fabric/                  # Unified CLI dispatcher & entrypoints
├── internal/
│   ├── agentloop/               # Worktree loop, CapScope, skills, diff hygiene & review
│   ├── codegraph/               # Multi-language AST/Spec graph, @effects, PPR & impact
│   ├── contextcompiler/         # Zero-embedding RRF Context Pack compiler & SHA-256 cache
│   ├── api/ webui/ mcpserver/   # Mission Control Web UI, REST/SSE API & 18-tool MCP server
│   ├── mutation/ sandbox/       # Diff-scoped mutation audit, hooks & secret-scrubbed sandbox
│   ├── packet/ rewind/ memory/  # Structured Review Packets, Git snapshot refs & lessons
│   └── integrations/            # Jira, Linear, GitLab, GitHub, Slack, Discord & Teams
├── pkg/fabric/                  # Public embeddable Go client SDK
├── crates/ri/                   # Optional Rust repository-intelligence indexer (fabric-ri)
├── .agents/skills/              # 32 embedded stage-aware native SWE skills
└── docs/                        # Guides, architecture, trust boundaries, ADRs & evaluations
```

## Contributing & License

See [`CONTRIBUTING.md`](CONTRIBUTING.md) for development setup and contribution standards. Released under the [Apache 2.0 License](LICENSE).
