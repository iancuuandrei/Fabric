# 5-Minute Quickstart

Get **Fabric** running on any committed Git repository in five steps.

```mermaid
flowchart LR
    s1["1 · Init<br/>fabric init --auto"] --> s2["2 · Verify<br/>fabric doctor --human"]
    s2 --> s3["3 · Run Agent<br/>fabric agent --max-usd 1.50 --mutate"]
    s3 --> s4["4 · Inspect / Rewind<br/>fabric packet · rewind"]
    s4 --> s5["5 · Apply & Monitor<br/>fabric apply --branch · serve"]
```

## 1. Prerequisites

- **Git 2.35+**
- **Go 1.27+** (`go` on `PATH`)
- At least one model runtime:
  - **Claude Code CLI** (`claude`), OR
  - **API Key** (`ANTHROPIC_API_KEY`, `OPENAI_API_KEY`, OpenRouter, or local Ollama/vLLM), OR
  - **Codex CLI** / **OpenCode** / any **ACP stdio** agent

## 2. Build the Native Binaries

```bash
git clone https://github.com/iancuuandrei/Fabric.git
cd Fabric

go build -trimpath -o bin/fabric ./cmd/fabric      # Windows: -o bin/fabric.exe
cargo build --release --bin fabric-ri              # optional Rust repository intelligence
```

Add `bin/` to your `PATH` (or invoke `./bin/fabric` directly).

## 3. Initialize Your Target Repository

Inside any committed Git repository you want Fabric to work on:

```bash
# Auto-detect Claude Code CLI, API keys, Codex, and project test runner
fabric init --auto

# Or pick a backend explicitly:
fabric init --claude
fabric init --api anthropic --model claude-sonnet-4-5
fabric init --api openai --base-url http://127.0.0.1:11434/v1 --model qwen2.5-coder:32b

# Verify runtimes, checks, budget, and sandbox readiness
fabric doctor --human
```

## 4. Run, Inspect, and Safely Apply

```bash
# Launch an isolated coding run with a $1.50 spend cap and diff-scoped mutation audit
fabric agent --max-usd 1.50 --mutate "Fix edge-case input parsing and add regression tests"

# Check recent episodes and classic runs
fabric status --human

# Render the structured Review Packet (blast radius, test receipts, cost, churn)
fabric packet

# Optional: inspect or rewind automatic pre-edit Git checkpoints
fabric rewind --list
fabric rewind --to 1

# Dry-run validate, then apply cleanly to a new branch
fabric apply --dry-run
fabric apply --branch fabric/fix-parsing
```

If an episode stops early at a budget limit, bump the cap and resume from the exact saved turn:

```bash
fabric agent --resume <RUN_PREFIX> --max-usd 3.00 --max-turns 32
```

## 5. Open Mission Control

```bash
fabric serve --addr 127.0.0.1:7420
```

Open `http://127.0.0.1:7420` for the Kanban board, live SSE streaming logs, Review Packet diffs, and OpenAPI 3.1 explorer.

## Next Steps

- [Context Compiler, Spec Graph & Skills](context-and-codegraph.md) — Explore zero-embedding context ranking and Javadoc Spec Cards.
- [Production Agent Runtime](production-agent-runtime.md) — Configure tournaments, Docker sandboxes, hooks, and `fabric.toml`.
- [Mission Control, API & MCP](api-and-mcp.md) — Connect Claude Code, Cursor, or Codex to Fabric's 18-tool MCP server.
