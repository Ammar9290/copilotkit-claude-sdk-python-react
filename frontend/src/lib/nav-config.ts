/**
 * The nav, the route headers, and the README status table all read from here,
 * so a doc page and its implementation status are described exactly once.
 *
 * Route paths mirror the doc URLs under docs.copilotkit.ai/claude-sdk-python.
 * `agentId` is the id the agent is registered under in
 * `backend/src/agents/registry.py`, which is also the FastAPI path it is
 * mounted at — so a route, its doc page, and its agent line up in one place.
 *
 * On the statuses: several routes are `broken` for the same reason, and it is
 * a documentation gap rather than a bug in this repo. Their doc pages publish
 * a backend *tool* (get_weather, write_document, display_flight, the three
 * delegation tools) but no framework page shows how to register a backend tool
 * against `ClaudeAgentAdapter`. The Quickstart's `run_with_claude_agent_sdk`
 * bridge would, except it opens by calling six helpers it never defines. This
 * repo ships the doc's code as published; the two places it adds a bridge of
 * its own (`get_weather` on Tool Call Rendering, `display_flight` on A2UI
 * Fixed Schema) are marked `partial` for that reason — see README §9.1.
 *
 * ── Nav groups mirror the live doc sidebar (synced 2026-11-20) ──────────────
 * The doc nav nests Generative UI under Controlled / Declarative / Open-ended
 * and Interactivity under Shared State / Human-in-the-Loop. The sidebar here
 * renders a flat list of groups, so those nests are spelled out as separate
 * `Group · Subgroup` titles rather than a tree. Programmatic Control and Agent
 * Config are live doc pages the sidebar omits, so they sit in `Reference` with
 * `offNav: true`, the same treatment the prebuilt component pages already get.
 */

/**
 * There is exactly one doc-sync date in this repo, and it is not here: it is
 * `syncedAt` in `doc-snapshot/manifest.json`, written every time the sync
 * button runs. A hand-maintained date alongside it only ever drifted out of
 * agreement with the machine one, so it was removed — `/doc-sync` is the
 * single place that answers "how current are these docs".
 */
export const DOCS_ROOT = "https://docs.copilotkit.ai/claude-sdk-python";

export type RouteStatus = "working" | "partial" | "reference" | "broken" | "not-started";

export interface RouteMeta {
  path: string;
  title: string;
  docPath: string;
  summary: string;
  status: RouteStatus;
  statusNote?: string;
  /** True when the page exists but the framework's doc sidebar omits it. */
  offNav?: boolean;
  /** Owns a live surface at `<path>/demo-chat`. */
  hasDemo?: boolean;
  /** Agent id from `backend/src/agents/registry.py`. */
  agentId?: string;
}

export function demoPath(route: RouteMeta): string | undefined {
  if (!route.hasDemo) return undefined;
  return route.path === "/" ? "/demo-chat" : `${route.path}/demo-chat`;
}

export interface NavGroup {
  title: string;
  routes: RouteMeta[];
}

/** The shared explanation behind every `broken` status in this repo. */
export const TOOL_BRIDGE_GAP =
  "The page's backend tool is published as a schema and a handler, but no doc page shows how to register a backend tool against ClaudeAgentAdapter, so the agent cannot call it.";

export const NAV: NavGroup[] = [
  {
    title: "Getting Started",
    routes: [
      {
        path: "/",
        title: "Introduction",
        docPath: "/claude-sdk-python",
        summary: "What this harness covers, and where the docs run out.",
        status: "reference",
        statusNote: "Landing page — orientation, the agent roster, and the tool-bridge gap.",
      },
      {
        path: "/quickstart",
        hasDemo: true,
        agentId: "claude_agent",
        title: "Quickstart",
        docPath: "/claude-sdk-python/quickstart?agent=bring-your-own",
        summary:
          "The bring-your-own-agent path: ClaudeAgentAdapter behind FastAPI, reached over AG-UI by the Copilot Runtime.",
        status: "working",
      },
    ],
  },
  {
    title: "Prebuilt Components",
    routes: [
      {
        path: "/prebuilt-components/chat",
        hasDemo: true,
        agentId: "agentic_chat",
        title: "CopilotChat",
        docPath: "/claude-sdk-python/prebuilt-components/chat",
        summary:
          "The base inline chat surface, sized to fill whatever container you give it.",
        status: "working",
      },
      {
        path: "/prebuilt-components/sidebar",
        hasDemo: true,
        agentId: "prebuilt-sidebar",
        title: "CopilotSidebar",
        docPath: "/claude-sdk-python/prebuilt-components/sidebar",
        summary:
          "The collapsible docked chat that sits alongside your main content rather than covering it.",
        status: "working",
      },
      {
        path: "/prebuilt-components/popup",
        hasDemo: true,
        agentId: "prebuilt-popup",
        title: "CopilotPopup",
        docPath: "/claude-sdk-python/prebuilt-components/popup",
        summary:
          "The floating launcher that opens an overlay chat on top of the page.",
        status: "working",
      },
      {
        path: "/prebuilt-components/chat-controls",
        hasDemo: true,
        agentId: "chat-controls",
        title: "Open, close, and feedback",
        docPath: "/claude-sdk-python/prebuilt-components/chat-controls",
        summary:
          "Driving modal state from your own UI with useCopilotChatConfiguration, and capturing thumbs up/down.",
        status: "working",
      },
    ],
  },
  {
    title: "Custom Look and Feel",
    routes: [
      {
        path: "/custom-look-and-feel/css",
        hasDemo: true,
        agentId: "chat-customization-css",
        title: "CSS Customization",
        docPath: "/claude-sdk-python/custom-look-and-feel/css",
        summary:
          "Re-skinning the chat with the doc's Halcyon variables and the .copilotKit* class hooks.",
        status: "working",
      },
      {
        path: "/custom-look-and-feel/slots",
        hasDemo: true,
        agentId: "chat-slots",
        title: "Slots",
        docPath: "/claude-sdk-python/custom-look-and-feel/slots",
        summary:
          "Overriding chat sub-components at all three levels: class strings, prop objects, and whole components.",
        status: "working",
      },
      {
        path: "/custom-look-and-feel/markdown",
        hasDemo: true,
        agentId: "markdown-rendering",
        title: "Markdown Rendering",
        docPath: "/claude-sdk-python/custom-look-and-feel/markdown",
        summary:
          "Restyling assistant-message markdown through the markdownRenderer slot — a components map that swaps the element rendered for one HTML tag.",
        status: "not-started",
        statusNote:
          "Implemented from the doc; not yet run against the agent.",
      },
      {
        path: "/custom-look-and-feel/headless-ui",
        hasDemo: true,
        agentId: "headless-simple",
        title: "Headless UI",
        docPath: "/claude-sdk-python/custom-look-and-feel/headless-ui",
        summary:
          "A chat built from useAgent, useCopilotKit and useRenderToolCall alone, with no CopilotKit chrome.",
        status: "working",
      },
      {
        path: "/custom-look-and-feel/reasoning-messages",
        hasDemo: true,
        agentId: "reasoning-default",
        title: "Reasoning Messages",
        docPath: "/claude-sdk-python/custom-look-and-feel/reasoning-messages",
        summary:
          "The built-in reasoning card, and the header/content sub-slots that replace parts of it.",
        status: "working",
        statusNote:
          "Reasoning arrives from Claude extended thinking, which the adapter turns into REASONING_MESSAGE_* events. The doc's own reasoning_agent.py bypasses the adapter entirely — see README §9.",
      },
      {
        path: "/multimodal-attachments",
        hasDemo: true,
        agentId: "multimodal",
        title: "Multimodal Attachments",
        docPath: "/claude-sdk-python/multimodal-attachments",
        summary:
          "Drag-and-drop file attachments sent to the agent as AG-UI content parts.",
        status: "working",
      },
      {
        path: "/voice",
        hasDemo: true,
        agentId: "voice",
        title: "Voice",
        docPath: "/claude-sdk-python/voice",
        summary:
          "A second runtime carrying a TranscriptionService, which is what makes the composer grow a mic button.",
        status: "working",
        statusNote:
          "The mic transcribes through OpenAI Whisper, so it needs OPENAI_API_KEY. Without one the route still runs via the doc's sample-audio button.",
      },
      {
        path: "/generative-ui/reasoning",
        hasDemo: true,
        agentId: "reasoning-custom",
        title: "Reasoning",
        docPath: "/claude-sdk-python/generative-ui/reasoning",
        summary:
          "Replacing the whole reasoning card through the messageView.reasoningMessage slot.",
        status: "working",
        statusNote: "Same extended-thinking dependency as Reasoning Messages.",
      },
    ],
  },
  {
    title: "Threads",
    routes: [
      {
        path: "/prebuilt-components/copilot-threads-drawer",
        hasDemo: true,
        agentId: "threads",
        title: "Threads Drawer",
        docPath: "/claude-sdk-python/prebuilt-components/copilot-threads-drawer",
        summary:
          "The drop-in conversation switcher: a drawer and a chat sharing one configuration provider, with no active-thread state of your own.",
        status: "working",
        statusNote:
          "Needs CopilotKit Intelligence. Without INTELLIGENCE_API_KEY the runtime falls back to SSE and the list has nothing to show; without a licence token the drawer renders its locked view.",
      },
      {
        path: "/headless-threads",
        hasDemo: true,
        agentId: "threads",
        title: "Headless Threads",
        docPath: "/claude-sdk-python/headless-threads",
        summary:
          "The same thread store behind your own list UI, including the rename action the prebuilt drawer does not surface.",
        status: "working",
        statusNote:
          "Same Intelligence precondition as the drawer. The two-step 'New conversation' reset is this repo's, joining two doc fragments.",
      },
    ],
  },
  {
    title: "Frontend Tools",
    routes: [
      {
        path: "/frontend-tools",
        hasDemo: true,
        agentId: "frontend_tools",
        title: "Frontend Tools",
        docPath: "/claude-sdk-python/frontend-tools",
        summary:
          "A tool the agent calls that executes in the browser and changes the page.",
        status: "working",
      },
    ],
  },
  {
    title: "Generative UI · Controlled",
    routes: [
      {
        path: "/generative-ui/tool-based",
        hasDemo: true,
        agentId: "gen-ui-tool-based",
        title: "Components as Tools",
        docPath: "/claude-sdk-python/generative-ui/tool-based",
        summary:
          "useComponent registering a React component as a tool the agent calls to render it.",
        status: "working",
        statusNote:
          "Works because useComponent registers a *frontend* tool, which the adapter forwards to Claude on its own.",
      },
      {
        path: "/generative-ui/state-rendering",
        hasDemo: true,
        agentId: "shared-state-streaming",
        title: "State Rendering",
        docPath: "/claude-sdk-python/generative-ui/state-rendering",
        summary:
          "useAgent subscribed to the State Streaming agent, rendering agent.state.document outside the chat, plus the in-chat messageView children sample.",
        status: "not-started",
        statusNote: "Built 2026-12-02 from the page code. Status is the team QA doc's; it is not recorded here yet.",
      },
      {
        path: "/generative-ui/tool-rendering",
        hasDemo: true,
        agentId: "tool-rendering",
        title: "Tool Call Rendering",
        docPath: "/claude-sdk-python/generative-ui/tool-rendering",
        summary:
          "Named renderers for get_weather and search_flights, plus the wildcard catch-all from useDefaultRenderTool.",
        status: "partial",
        statusNote:
          "get_weather reaches Claude through a repo-authored in-process MCP bridge (backend/src/agents/weather_mcp_server.py), not doc code. Ask for weather and a WeatherCard renders.",
      },
    ],
  },
  {
    title: "Generative UI · Declarative",
    routes: [
      {
        path: "/generative-ui/components",
        hasDemo: true,
        agentId: "gen-ui-components",
        title: "Components and surfaces",
        docPath: "/claude-sdk-python/generative-ui/components",
        summary:
          "The standard catalog on the provider: the agent answers with real UI via the render_ui tool instead of prose.",
        status: "not-started",
        statusNote:
          "Implemented from the doc; not yet run against the agent.",
      },
      {
        path: "/generative-ui/components/surfaces",
        hasDemo: true,
        agentId: "gen-ui-surfaces",
        title: "Surfaces",
        docPath: "/claude-sdk-python/generative-ui/components/surfaces",
        summary:
          "Named GenerativeUISurface targets on the page — a fallback row, a component allowlist, per-product rows, and an error boundary.",
        status: "not-started",
        statusNote:
          "Implemented from the doc; not yet run against the agent.",
      },
      {
        path: "/generative-ui/components/catalogs",
        hasDemo: true,
        agentId: "gen-ui-catalogs",
        title: "Catalogs",
        docPath: "/claude-sdk-python/generative-ui/components/catalogs",
        summary:
          "A custom catalog from createGenerativeUI — typed props, slots, extends, parameterOrder — and its A2UI export.",
        status: "not-started",
        statusNote:
          "Implemented from the doc; not yet run against the agent.",
      },
      {
        path: "/generative-ui/components/standard-catalog",
        hasDemo: true,
        agentId: "gen-ui-standard-catalog",
        title: "Standard catalog",
        docPath: "/claude-sdk-python/generative-ui/components/standard-catalog",
        summary:
          "standardUI extended with an app component, three components omitted, and Card overridden.",
        status: "not-started",
        statusNote:
          "Implemented from the doc; not yet run against the agent.",
      },
      {
        path: "/generative-ui/components/state-and-actions",
        hasDemo: true,
        agentId: "gen-ui-state-actions",
        title: "State and actions",
        docPath: "/claude-sdk-python/generative-ui/components/state-and-actions",
        summary:
          "App state bound into props, a renderer function wired to a real cart, an event sent to the agent, and a writable prop.",
        status: "not-started",
        statusNote:
          "Implemented from the doc; not yet run against the agent.",
      },
      {
        path: "/generative-ui/components/theming",
        hasDemo: true,
        agentId: "gen-ui-theming",
        title: "Theming",
        docPath: "/claude-sdk-python/generative-ui/components/theming",
        summary:
          "--a2ui-* variables through the provider theme, a dark override, and a CSS override the theme beats.",
        status: "not-started",
        statusNote:
          "Implemented from the doc; not yet run against the agent.",
      },
      {
        path: "/generative-ui/components/transports",
        hasDemo: true,
        agentId: "gen-ui-transports",
        title: "Transports",
        docPath: "/claude-sdk-python/generative-ui/components/transports",
        summary:
          "The tool transport scoped with agentIds — the same prompt to an agent that gets the envelope and one that does not.",
        status: "not-started",
        statusNote:
          "Implemented from the doc; not yet run against the agent.",
      },
      {
        path: "/generative-ui/components/markdown-mode",
        hasDemo: true,
        agentId: "gen-ui-markdown",
        title: "Markdown mode",
        docPath: "/claude-sdk-python/generative-ui/components/markdown-mode",
        summary:
          "transport: markdown — the agent writes a2ui fences in its reply and the client renders them.",
        status: "not-started",
        statusNote:
          "Implemented from the doc; not yet run against the agent.",
      },
      {
        path: "/generative-ui/components/from-a2ui",
        title: "Adopt from A2UI",
        docPath: "/claude-sdk-python/generative-ui/components/from-a2ui",
        summary:
          "Migrating from the a2ui renderer (v0.9) to the Components and surfaces engine (A2UI 1.0): the provider, catalog, operations and bindings.",
        status: "reference",
        statusNote:
          "A migration guide, not a live feature — reproduced as an in-app reference page with the doc's before/after code and bindings table.",
      },
      {
        path: "/generative-ui/a2ui",
        title: "A2UI",
        docPath: "/claude-sdk-python/generative-ui/a2ui",
        summary:
          "Overview of the A2UI declarative protocol: the two approaches, the three surface operations, catalog setup, and surface colors.",
        status: "reference",
        statusNote:
          "Hub page — the two working A2UI demos are Dynamic Schema and Fixed Schema below.",
      },
      {
        path: "/generative-ui/a2ui/dynamic-schema",
        hasDemo: true,
        agentId: "declarative-gen-ui",
        title: "Dynamic Schema A2UI",
        docPath: "/claude-sdk-python/generative-ui/a2ui/dynamic-schema",
        summary:
          "A bring-your-own-catalog dashboard where a secondary LLM designs the surface per request.",
        status: "working",
        statusNote:
          "The catalog is the doc's; passing it on the provider auto-injects generate_a2ui as a frontend tool, so no backend tool is needed. The doc's renderers.tsx has no import block — see README §9.",
      },
      {
        path: "/generative-ui/a2ui/fixed-schema",
        hasDemo: true,
        agentId: "a2ui-fixed-schema",
        title: "Fixed Schema A2UI",
        docPath: "/claude-sdk-python/generative-ui/a2ui/fixed-schema",
        summary:
          "A flight card whose component tree is authored as JSON up front; the tool supplies only the data.",
        status: "partial",
        statusNote:
          "display_flight reaches Claude through a repo-authored MCP bridge (backend/src/agents/flights_mcp_server.py). flight_schema.json and the SURFACE_ID/CATALOG_ID constants the doc omits are repo-supplied and marked as such; renderers.tsx has no import block — see README §9.1 and §9.4.",
      },
      {
        path: "/generative-ui/json-render",
        hasDemo: true,
        agentId: "byoc_json_render",
        title: "JSON Render",
        docPath: "/claude-sdk-python/generative-ui/json-render",
        summary:
          "The agent replies with a { root, elements } JSON spec, rendered through a typed @json-render/react registry in the assistant-message slot.",
        status: "not-started",
        statusNote:
          "Implemented from the doc; not yet run against the agent. The page prints 4 of its 13 files; the rest come from the showcase source its Code tab loads.",
      },
      {
        path: "/generative-ui/hashbrown",
        hasDemo: true,
        agentId: "declarative-hashbrown-demo",
        title: "Hashbrown",
        docPath: "/claude-sdk-python/generative-ui/hashbrown",
        summary:
          "The agent streams a { ui: [...] } envelope that @hashbrownai/react parses and renders progressively, part by part.",
        status: "not-started",
        statusNote:
          "Implemented from the doc; not yet run against the agent. The page prints 3 of its 11 files; the rest come from the showcase source its Code tab loads.",
      },
    ],
  },
  {
    title: "Generative UI · Open-ended",
    routes: [
      {
        path: "/generative-ui/mcp-apps",
        title: "MCP Apps",
        docPath: "/claude-sdk-python/generative-ui/mcp-apps",
        summary:
          "MCP servers that expose tools with UI resources; the runtime renders the widget inline in the chat as a sandboxed iframe.",
        status: "reference",
        statusNote:
          "Depends on an external MCP server (e.g. Excalidraw) and the runtime middleware intercepting the agent's MCP tool call. Documented as an in-app reference page rather than run live.",
      },
      {
        path: "/generative-ui/open-generative-ui",
        hasDemo: true,
        agentId: "open-gen-ui",
        title: "Open Generative UI",
        docPath: "/claude-sdk-python/generative-ui/open-generative-ui",
        summary:
          "The agent generates complete sandboxed HTML/CSS/JS and streams it live into the chat via the runtime-injected generateSandboxedUi tool.",
        status: "not-started",
        statusNote:
          "Implemented from the doc; not yet run against the agent. Works on the adapter's frontend-tool forwarding — no backend tool needed.",
      },
    ],
  },
  {
    title: "Interactivity · Shared State",
    routes: [
      {
        path: "/shared-state",
        hasDemo: true,
        agentId: "shared-state-read-write",
        title: "Shared State",
        docPath: "/claude-sdk-python/shared-state",
        summary:
          "The two-way channel: the UI writes preferences through setState, the agent writes notes back.",
        status: "broken",
        statusNote:
          "The UI-to-agent direction works. The agent-to-UI direction does not: set_notes is a backend tool with no registration path, and the adapter's ag_ui_update_state substitute does not carry notes back to the panel in practice.",
      },
      {
        path: "/shared-state/rendering-in-app",
        hasDemo: true,
        agentId: "shared-state-read-write",
        title: "Render state in your app",
        docPath: "/claude-sdk-python/shared-state/rendering-in-app",
        summary:
          "The same agent state rendered as a main-view canvas rather than inside the chat.",
        status: "working",
        statusNote:
          "The doc page is framework-neutral and ships a generic Canvas, so this route follows the google-adk layout: canvas as primary content, chat docked beside it.",
      },
      {
        path: "/shared-state/streaming",
        hasDemo: true,
        agentId: "shared-state-streaming",
        title: "State Streaming",
        docPath: "/claude-sdk-python/shared-state/streaming",
        summary:
          "The page's stream_document_state loop copies write_document.document into state.document per token; useAgent re-renders a live document panel.",
        status: "not-started",
        statusNote: "Built 2026-12-02 from the page code. Status is the team QA doc's; it is not recorded here yet.",
      },
      {
        path: "/shared-state/agent-readonly",
        hasDemo: true,
        agentId: "readonly-state-agent-context",
        title: "Agent Read-Only Context",
        docPath: "/claude-sdk-python/shared-state/agent-readonly",
        summary:
          "useAgentContext as a one-way UI-to-agent channel — props for the agent, with no setter.",
        status: "working",
        statusNote:
          "The adapter folds input_data.context into the system prompt itself, which is exactly what the doc's snippet does by hand.",
      },
    ],
  },
  {
    title: "Interactivity · Human-in-the-Loop",
    routes: [
      {
        path: "/human-in-the-loop",
        hasDemo: true,
        agentId: "hitl-in-chat",
        title: "HITL Overview",
        docPath: "/claude-sdk-python/human-in-the-loop",
        summary:
          "useHumanInTheLoop suspending the run behind a time picker until the user answers.",
        status: "working",
      },
      {
        path: "/human-in-the-loop/use-interrupt",
        hasDemo: true,
        agentId: "hitl-interrupt",
        title: "Pausing the Agent for Input",
        docPath: "/claude-sdk-python/human-in-the-loop/useInterrupt",
        summary:
          "The interrupt pattern: a step that must stop for a human. Wired with useHumanInTheLoop (schedule_meeting), the path the doc prescribes for a framework that cannot pause mid-tool.",
        status: "working",
        statusNote:
          "The doc's useInterrupt code is shown as reference; the adapter cannot emit interrupts, so the demo uses a frontend tool.",
      },
      {
        path: "/human-in-the-loop/headless",
        hasDemo: true,
        agentId: "hitl-headless",
        title: "Headless Interrupts",
        docPath: "/claude-sdk-python/human-in-the-loop/headless",
        summary:
          "Resolve the agent's question outside the chat: a useFrontendTool promise handler stages the payload in app state and a surface beside the chat renders the picker.",
        status: "working",
        statusNote:
          "The doc's key snippet is skipped upstream (region 'headless-promise-primitives' missing); built from the page's prose.",
      },
      {
        path: "/human-in-the-loop/governed-actions",
        hasDemo: true,
        agentId: "hitl-governed",
        title: "Governed Action Approval UI",
        docPath: "/claude-sdk-python/human-in-the-loop/governed-actions",
        summary:
          "An approval checkpoint before a side-effecting action runs. Wired with the doc's useHumanInTheLoop (approve_governed_action) pattern; the useInterrupt variant is shown as reference.",
        status: "working",
      },
    ],
  },
  {
    title: "Agent Capabilities",
    routes: [
      {
        path: "/agent-capabilities/built-in-agent",
        title: "Built-in Agent",
        docPath: "/integrations/built-in-agent",
        summary:
          "CopilotKit's runtime-hosted agent, mapped to the Claude Agent SDK's bring-your-own adapter — the model, tools and MCP concepts, side by side.",
        status: "reference",
        statusNote:
          "Documents a different integration (the Built-in Agent). Adapted here as a concept map to the Claude Agent SDK; the live equivalents are elsewhere in this app.",
      },
      {
        path: "/agent-capabilities/server-tools",
        title: "Server Tools",
        docPath: "/integrations/built-in-agent/server-tools",
        summary:
          "Backend tools: the Built-in Agent's defineTool mapped to the Claude SDK's create_sdk_mcp_server, with the repo's real weather bridge.",
        status: "reference",
        statusNote:
          "Adapted from the Built-in Agent docs. The live demo is Tool Call Rendering.",
      },
      {
        path: "/agent-capabilities/mcp-servers",
        title: "MCP Servers",
        docPath: "/integrations/built-in-agent/mcp-servers",
        summary:
          "Connecting MCP servers: the Built-in Agent's mcpServers mapped to the Claude SDK's native mcp_servers, in-process and external.",
        status: "reference",
        statusNote:
          "Adapted from the Built-in Agent docs. The Claude SDK supports MCP natively; the in-process case is live on Tool Call Rendering.",
      },
      {
        path: "/agent-capabilities/model-selection",
        title: "Model Selection",
        docPath: "/integrations/built-in-agent/model-selection",
        summary:
          "Choosing a model: the Built-in Agent's provider:model strings mapped to the Claude adapter's model option and ANTHROPIC_MODEL.",
        status: "reference",
        statusNote:
          "Adapted from the Built-in Agent docs. The Claude Agent SDK is Anthropic-only; the model is set from the environment here.",
      },
      {
        path: "/agent-capabilities/advanced-configuration",
        title: "Advanced Configuration",
        docPath: "/integrations/built-in-agent/advanced-configuration",
        summary:
          "The Built-in Agent's option surface mapped to the Claude adapter's ClaudeAgentOptions — turns, prompt, extended thinking, and what does not carry over.",
        status: "reference",
        statusNote:
          "Adapted from the Built-in Agent docs, against this repo's build_adapter.",
      },
      {
        path: "/multi-agent/subagents",
        hasDemo: true,
        agentId: "subagents",
        title: "Sub-agents",
        docPath: "/claude-sdk-python/multi-agent/subagents",
        summary:
          "A supervisor delegating to research, writing and critique sub-agents, with a live delegation log.",
        status: "broken",
        statusNote:
          "The three delegation tools are backend tools, so the supervisor has nothing to call. The log renders and stays empty.",
      },
    ],
  },
  {
    title: "Runtime",
    routes: [
      {
        path: "/backend/copilot-runtime",
        title: "Copilot Runtime",
        docPath: "/claude-sdk-python/backend/copilot-runtime",
        summary:
          "The trusted server between the frontend and the agents — setup, agent routing by map key, header forwarding, and built-in middleware.",
        status: "reference",
        statusNote: "Backend reference, summarized against this repo's runtime route.",
      },
      {
        path: "/backend/runtime-endpoints",
        title: "Runtime HTTP endpoints",
        docPath: "/claude-sdk-python/backend/runtime-endpoints",
        summary:
          "The HTTP routes the runtime serves, and the multi-route vs single-route distinction this repo depends on for threads.",
        status: "reference",
        statusNote: "Backend reference. Explains the catch-all/single-route traps (README §9.11, §9.19).",
      },
      {
        path: "/backend/custom-agent",
        title: "Use any model router",
        docPath: "/claude-sdk-python/backend/custom-agent",
        summary:
          "Factory mode: bring your own AI SDK, TanStack AI, or OpenAI-compatible router — contrasted with this repo's HttpAgent bring-your-own path.",
        status: "reference",
        statusNote: "Backend reference for the Built-in Agent's factory mode.",
      },
      {
        path: "/backend/agent-runner",
        title: "AgentRunner and persistence",
        docPath: "/claude-sdk-python/backend/agent-runner",
        summary:
          "Where chat history lives: the in-memory, SQLite and Intelligence runners, bounding the in-memory store, and extending one.",
        status: "reference",
        statusNote: "Backend reference. A TypeScript-runtime concept.",
      },
      {
        path: "/backend/ag-ui",
        title: "Connect AG-UI agents",
        docPath: "/claude-sdk-python/backend/ag-ui",
        summary:
          "The AG-UI protocol itself: useAgent and event subscription, the proxy pattern, and how agents slot into the runtime — the heart of this repo.",
        status: "reference",
        statusNote: "Backend reference, and exactly how this harness reaches its Python agent.",
      },
      {
        path: "/auth",
        title: "Authentication",
        docPath: "/claude-sdk-python/auth",
        summary:
          "Forwarding a user token from the frontend, gating it in onRequest, tool gating, and thread authorization.",
        status: "reference",
        statusNote: "Backend reference. The doc marks a live demo; implemented here as a notes panel.",
      },
    ],
  },
  {
    title: "Reference",
    routes: [
      {
        path: "/programmatic-control",
        hasDemo: true,
        agentId: "programmatic-control",
        title: "Programmatic Control",
        docPath: "/claude-sdk-python/programmatic-control",
        summary:
          "Driving runs from code with addMessage, runAgent, stopAgent and subscribe — no chat component.",
        status: "partial",
        offNav: true,
        statusNote:
          "Live doc page the current sidebar omits. addMessage / runAgent / subscribe all work. The page's own promise-based pause section renders as a placeholder in the published docs: 'snippet skipped: region headless-promise-primitives missing'.",
      },
      {
        path: "/agent-config",
        hasDemo: true,
        agentId: "agent-config",
        title: "Agent Config",
        docPath: "/claude-sdk-python/agent-config",
        summary:
          "A typed config object the UI owns, published to the agent and folded into the system prompt each turn.",
        status: "partial",
        offNav: true,
        statusNote:
          "Live doc page the current sidebar omits. The doc's useAgentContext frontend works. Its backend half does not: read_properties reads forwarded_props, and the adapter drops every key outside its ALLOWED_FORWARDED_PROPS whitelist — tone, expertise and responseLength are all outside it.",
      },
      {
        path: "/doc-sync",
        title: "Doc drift",
        docPath: "/claude-sdk-python",
        summary:
          "Re-fetches the markdown behind every tracked doc page and diffs it against the stored snapshot, flagging changes inside code blocks.",
        status: "reference",
      },
    ],
  },
];

export const ALL_ROUTES: RouteMeta[] = NAV.flatMap((g) => g.routes);

export function findRoute(path: string): RouteMeta | undefined {
  return ALL_ROUTES.find((r) => r.path === path);
}

export function docUrl(route: RouteMeta): string {
  return `https://docs.copilotkit.ai${route.docPath}`;
}

export const STATUS_LABEL: Record<RouteStatus, string> = {
  working: "Working",
  partial: "Partial",
  reference: "Reference",
  broken: "Broken",
  "not-started": "Not started",
};
