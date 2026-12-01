#!/usr/bin/env bash
# HARNESS: starts every Claude Agent SDK (Python) + React server on its harness ports (QA-RULES §4: never 3000/8000).
#   8560 Python agent server (backend/src/agent_server.py, FastAPI; doc: 8000), via the source's own AGENT_PORT override
#   3380 Next.js dev (doc: 3000); every Copilot Runtime route lives inside it (/api/copilotkit*), reaching the agent via AGENT_URL
#   8561 reserved for the doc's MCP server example (doc: 3101); no page in this harness runs one.
# Keys: backend/.env (ANTHROPIC_API_KEY) and frontend/.env.local (OPENAI_API_KEY, INTELLIGENCE_API_KEY);
# see .env.example. A missing file starts the servers without keys.
cd "$(dirname "$0")"
mkdir -p logs
(cd backend && AGENT_PORT=8560 uv run python src/agent_server.py > ../logs/agent-8560.log 2>&1) &
(cd frontend && AGENT_URL=http://localhost:8560 NODE_OPTIONS=--max-old-space-size=4096 npx next dev --port 3380 > ../logs/next-3380.log 2>&1) &
wait
