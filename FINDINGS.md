# Findings: CopilotKit docs, Claude Agent SDK (Python) + React

Open doc defects for https://docs.copilotkit.ai/claude-sdk-python (React / Next.js frontend, Claude Agent SDK agent server in Python / FastAPI), found by following each page verbatim in this harness. Numbers are stable IDs (code cites `FINDINGS.md #N`); gaps are removed findings.

Stack: `@copilotkit/react-core` / `@copilotkit/runtime` 1.90.2, `@ag-ui/client` 1.0.5, `next` 16.3.0, `react` 19.2.8 · `ag-ui-claude-sdk` 0.1.5, `claude-agent-sdk` 0.2.152 (Python 3.12.14 via uv) · agent model `claude-opus-4-8` (the Quickstart's) · Node 24.19, npm 11 · Microsoft Windows 11 Pro · docs snapshot in `doc-snapshot/`. CI installs npm `latest` CopilotKit / AG-UI each run.

## Dev blockers (seen with `npm run dev` and normal use of the page)

### [Sub-Agents](https://docs.copilotkit.ai/claude-sdk-python/multi-agent/subagents)
**#1 No page shows how to attach the page's backend delegation tool to `ClaudeAgentAdapter`, so the sub-agent flow has to be guessed.**
- **Doc:** the Quickstart's `main.py` builds `ClaudeAgentAdapter(... "tools": [] ...)`; the Sub-Agents page publishes backend tools plus a handler and imports `normalize_claude_model` from `agents.claude_agent_sdk_adapter`, a module that is never published.
- **Result:** no documented way to register a backend-executed tool on the adapter; the page is unrunnable as printed (team QA doc: "Missing Implementation Details"; source harness README §9.1, §9.7).

## Minor notes

- Programmatic Control (#2): where the promise-based "Resolving a frontend tool call from a button" snippet should be, the page prints `<!-- snippet skipped: region 'headless-promise-primitives' missing in claude-sdk-python::interrupt-headless -->`; `addMessage` / `runAgent` / `stopAgent` / `subscribe` work.
- Agent Config (#3): the frontend half (`useAgentContext`, sent as `input_data.context`) works; the backend half `read_properties(forwarded_props)` reads a field the frontend never writes, and `ClaudeAgentAdapter` filters `tone` / `expertise` / `responseLength` out of `forwarded_props` anyway.
- Next.js dev "N Issues" badge hidden with `devIndicators: false` (HARNESS, QA-RULES §1).

## Build-only

- See the source harness README §9 for sample type errors kept verbatim.
