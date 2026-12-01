# Fabric Documentation Hub

Task-oriented navigation, repository ownership map, and architecture index for **Fabric**.

---

## Find What You Need

| I want to... | Best Guide | Primary Command / Endpoint |
| :--- | :--- | :--- |
| **Build & run my first coding task in 5 minutes** | [5-Minute Quickstart](guides/quickstart.md) | `fabric init --auto` → `fabric agent` |
| **Understand zero-embedding Context Packs & Spec Cards** | [Context Compiler & Spec Graph](guides/context-and-codegraph.md) | `fabric context --spec-only` / `fabric graph --spec` |
| **Configure budgets, Docker sandboxes, tournaments & hooks** | [Production Agent Runtime](guides/production-agent-runtime.md) | `fabric.toml`, `fabric tournament`, `fabric mutate` |
| **Browse or override the 32 native workflow skills** | [Engineering Skills Catalog](guides/procedures.md) | `fabric skills list` / `fabric skills install` |
| **Run agents from Jira, Linear, GitLab, GitHub, or Slack** | [Engineering Integrations](guides/integrations.md) | `fabric ticket`, `fabric notify`, `POST /v1/webhooks/{provider}` |
| **Use the Web Kanban UI, REST/SSE API, MCP, or Go SDK** | [Mission Control, API & MCP](guides/api-and-mcp.md) | `fabric serve`, `fabric mcp`, `GET /v1/openapi.json` |
| **Inspect trust boundaries, secret scrubbing & write isolation** | [Security Trust Boundary](security/trust-boundary.md) | `internal/agentloop/capabilities.go` + `internal/sandbox` |
| **Look up CLI subcommands and flags** | [CLI Reference](reference/cli.md) | `fabric --help` |
| **Build reproducible release archives & verify hashes** | [Release Guide](guides/release.md) | `scripts/release-build.ps1`, `scripts/release-verify.ps1` |
| **Read v1 classic task-graph controller & Rust RI docs** | [Classic Controller & RI Guides](guides/classic-internals.md) | `fabric run --autonomous`, `fabric ri ...` |

---

## System Overview

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/architecture-dark.svg">
    <img src="assets/architecture-light.svg" alt="Fabric System Architecture" width="100%">
  </picture>
</p>

## Repository Code Map (Go + Rust)

```mermaid
flowchart LR
    cmd["cmd/fabric<br/>CLI Entrypoints"] --> sdk["pkg/fabric<br/>Public Go SDK"] --> loop["internal/agentloop<br/>Worktree Loop + Skills + Review"]
    api["internal/api + webui + mcpserver<br/>REST/SSE + Kanban + 18 MCP Tools"] --> sdk
    loop --> ctx["internal/contextcompiler + codegraph<br/>Javadoc Specs + PPR + BM25 + Hops"]
    loop --> gates["internal/mutation + diagnostics + sandbox<br/>AST Vet + Mutation Audit + Isolation"]
    loop --> mem["internal/memory + packet + rewind<br/>Lessons + Review Packet + Snapshots"]
    cmd --> intg["internal/integrations + githubflow<br/>Jira · Linear · GitLab · GitHub · Chat"]
    ctx -.->|"optional snapshot/query"| ri["crates/ri (Rust)<br/>fabric-ri Indexer & SCIP"]
```

| Package / Crate | Responsibility |
| :--- | :--- |
| [`cmd/fabric`](../cmd/fabric) | Unified CLI dispatcher (`agent`, `context`, `graph`, `tournament`, `packet`, `rewind`, `mutate`, `apply`, `ticket`, `issue`, `pr`, `serve`, `mcp`, `bench`, `skills`) + classic controller routes. |
| [`internal/contextcompiler`](../internal/contextcompiler) | Zero-embedding Context Pack compiler: SHA-256 cache, `BM25` + `PersonalizedRank` + `--hops` BFS + Git co-change fusion, `L3 → L0` budget packing, nested `AGENTS.md`, `UntestedSymbols`, and skill affinity. |
| [`internal/codegraph`](../internal/codegraph) | Multi-language Code Knowledge Graph + `SymbolSpec` extractor (Javadoc/JSDoc/GoDoc/Python/Rust tags + static `@effects`), `CALLS`/`USES_TYPE`/`TESTS`/`DOCUMENTS` edges, `PersonalizedRank`, and `Impact`. |
| [`internal/agentloop`](../internal/agentloop) | Worktree-isolated coding loop, Turn-1 Context Compiler injection, `CapScope` enforcement, Epoch Observation Masking, inline edit diagnostics, stage-aware skill activations, diff hygiene, and precision review. |
| [`internal/api`](../internal/api), [`internal/webui`](../internal/webui), [`internal/mcpserver`](../internal/mcpserver) | Strict-CSP Mission Control Web UI, OpenAPI 3.1 HTTP/SSE server, fail-closed HMAC inbound webhooks, and 18-tool stdio MCP server. |
| [`internal/integrations`](../internal/integrations), [`internal/githubflow`](../internal/githubflow) | Adapters for Jira Cloud/DC, Linear, GitLab, GitHub (`gh`), Slack, Discord, Microsoft Teams, and signed outbound webhooks. |
| [`internal/packet`](../internal/packet), [`internal/mutation`](../internal/mutation), [`internal/rewind`](../internal/rewind), [`internal/memory`](../internal/memory) | Structured Review Packets (`skills_used`, `hygiene_notes`), diff-scoped mutation audits, lightweight Git snapshot refs, and `.harness/memory/lessons.jsonl`. |
| [`pkg/fabric`](../pkg/fabric) | Public embeddable Go client SDK wrapping episode orchestration, graph/context queries, and safe apply. |
| [`crates/ri`](../crates/ri) | Optional Rust repository-intelligence indexer and SCIP/lexical sidecar (`fabric-ri`). |

---

## Documentation Sections

### Guides & Reference
- [5-Minute Quickstart](guides/quickstart.md) · [Production Agent Runtime](guides/production-agent-runtime.md) · [Context Compiler & Spec Graph](guides/context-and-codegraph.md)
- [Engineering Skills Catalog](guides/procedures.md) · [Go PPR Context Selection](guides/go-context-ppr.md)
- [Engineering Integrations](guides/integrations.md) · [Mission Control, API & MCP](guides/api-and-mcp.md) · [CLI Reference](reference/cli.md)

### Architecture, Safety & Research
- **[System Architecture](architecture/system.md)** — Control flow, write-ownership isolation, verification gates, and evidence boundaries.
- **[Security Trust Boundary](security/trust-boundary.md)** — Isolation guarantees, secret scrubbing, `CapScope` enforcement, and known limits.
- **[Normative Specifications](specifications/)** & **[Architecture Decision Records (ADRs)](adr/)** — Language split, authority, journal effects, and RI boundaries.
- **[2025–2026 Harness Research](research/harness-best-practices-2026.md)**, **[Research Provenance](research/oss-mechanisms.md)**, and **[v2 Product Roadmap](roadmap/v2-product-plan.md)**.

### Classic Controller Internals & Historical Archives
- **[Classic Controller, Provider & RI Guides](guides/classic-internals.md)** — Deep-dive guides for the deterministic v1 task-graph controller (`fabric run --autonomous`), `fabric-ri`, Codex confinement, and OpenCode/Responses protocols.
- **v1 Getting-Started Records:** [Windows installed-task guide](getting-started/installed-autonomous-task.md) · [Local plan route](getting-started/local-plan.md) · [Real-task record](getting-started/real-task.md)
- **Evaluations & Releases:** [Release guide](guides/release.md) · [Evaluation status ledger](evaluation/status.md) · [v1 product gate](development/v1-product-gate.md) · [v1.0.0 release acceptance](evaluation/v1-release-acceptance.md) · [Real-repo eval harness](../evals/v1/README.md)
- **Contributing & Policy:** [Contributing](../CONTRIBUTING.md) · [Codex integration](../integrations/codex/fabric/README.md) · [Documentation standard](contributing/documentation-standard.md) · [Source history policy](contributing/source-history.md)

## Evidence Vocabulary

Fabric separates implemented behavior from pinned run/package evidence using **PASS**, **FAIL**, **NOT RUN**, **BLOCKED**, and **UNKNOWN**. Missing timing, usage, or provider telemetry is recorded as unavailable — never zero.
