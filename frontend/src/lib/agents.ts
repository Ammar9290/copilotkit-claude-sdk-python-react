/**
 * The agent ids this app can address.
 *
 * Mirrors the keys of `REGISTRY` in `backend/src/agents/registry.py`, which is
 * also where each agent is mounted: id `tool-rendering` is served at
 * `${AGENT_URL}/tool-rendering`. Keeping the list here rather than fetching it
 * means the runtime route can be built synchronously at module load.
 *
 * The Quickstart registers exactly one agent (`claude_agent`) at the server
 * root. This harness needs one conversation per doc route, so the Python
 * server mounts each agent at its own path with
 * `add_claude_fastapi_endpoint(app, adapter, path=f"/{agent_id}")` and each
 * gets its own `HttpAgent`.
 */

export const AGENT_IDS = [
  "claude_agent",
  "agentic_chat",
  "prebuilt-sidebar",
  "prebuilt-popup",
  "chat-controls",
  // One agent for all three Rich Threads routes — `useThreads` scopes its list
  // by agentId, so separate ids would mean three disjoint thread lists.
  "threads",
  "chat-customization-css",
  "chat-slots",
  "headless-simple",
  "markdown-rendering",
  "reasoning-default",
  "reasoning-custom",
  "multimodal",
  "voice",
  "tool-rendering",
  "gen-ui-tool-based",
  "a2ui-fixed-schema",
  "declarative-gen-ui",
  "gen-ui-components",
  "gen-ui-surfaces",
  "gen-ui-catalogs",
  "gen-ui-standard-catalog",
  "gen-ui-state-actions",
  "gen-ui-theming",
  "gen-ui-transports",
  "gen-ui-transports-plain",
  "gen-ui-markdown",
  // Ids as the JSON Render and Hashbrown pages publish them.
  "byoc_json_render",
  "declarative-hashbrown-demo",
  "frontend_tools",
  "hitl-in-chat",
  "hitl-interrupt",
  "hitl-headless",
  "hitl-governed",
  "programmatic-control",
  "shared-state-read-write",
  "readonly-state-agent-context",
  "shared-state-streaming", // ADDED: State Streaming / State Rendering (own loop in agent_server.py)
  "subagents",
  "agent-config",
  "open-gen-ui",
] as const;

export type AgentId = (typeof AGENT_IDS)[number];

/** Where the Python agent server is listening. */
export const AGENT_URL = process.env.AGENT_URL ?? "http://localhost:8000";

/** The one agent the A2UI fixed-schema route scopes its runtime middleware to. */
export const A2UI_FIXED_AGENT_ID = "a2ui-fixed-schema";

/**
 * The one agent on the A2UI dynamic-schema runtime. That endpoint registers
 * only this agent and, unlike /api/copilotkit, configures no `a2ui` block —
 * the catalog on the provider is what enables A2UI and injects the tool.
 */
export const A2UI_DYNAMIC_AGENT_ID = "declarative-gen-ui";

/**
 * The one agent the Rich Threads routes bind to, and the only agent on the
 * Intelligence-mode runtime — the client opens a realtime thread channel per
 * advertised agent, so that runtime must advertise as few as possible.
 */
export const THREADS_AGENT_ID = "threads";

/** The one agent on /api/copilotkit-declarative-json-render. */
export const JSON_RENDER_AGENT_ID = "byoc_json_render";

/** The one agent on /api/copilotkit-declarative-hashbrown. */
export const HASHBROWN_AGENT_ID = "declarative-hashbrown-demo";

/** The one agent on /api/copilotkit-ogui, scoped by openGenerativeUI.agents. */
export const OPEN_GEN_UI_AGENT_ID = "open-gen-ui";

/**
 * The agents on the Components and surfaces runtime
 * (/api/copilotkit-components) — one per page, plus a second Transports agent
 * that page deliberately leaves out of `agentIds`.
 */
export const COMPONENTS_AGENT_IDS = [
  "gen-ui-components",
  "gen-ui-surfaces",
  "gen-ui-catalogs",
  "gen-ui-standard-catalog",
  "gen-ui-state-actions",
  "gen-ui-theming",
  "gen-ui-transports",
  "gen-ui-transports-plain",
  "gen-ui-markdown",
] as const satisfies readonly AgentId[];
