import { HttpAgent } from "@ag-ui/client";
import {
  CopilotRuntime,
  InMemoryAgentRunner,
  createCopilotRuntimeHandler,
} from "@copilotkit/runtime/v2";

import { AGENT_URL, OPEN_GEN_UI_AGENT_ID } from "@/lib/agents";

/**
 * The runtime behind the Open Generative UI route.
 *
 * `openGenerativeUI: { agents: [...] }` applies OpenGenerativeUIMiddleware to
 * the listed agents: it converts each agent's streamed `generateSandboxedUi`
 * tool call into `open-generative-ui` activity events, which the built-in
 * `OpenGenerativeUIActivityRenderer` mounts inside a sandboxed iframe.
 *
 * `generateSandboxedUi` reaches the agent as a FRONTEND tool in the run input.
 * The Claude adapter forwards the run's frontend tools to its model, so the
 * model sees the tool and calls it — the same mechanism that makes frontend
 * tools and A2UI dynamic-schema work in this repo, with no backend tool needed.
 *
 * A separate endpoint from /api/copilotkit so this middleware is scoped to this
 * one route. The `[[...slug]]` catch-all is load-bearing — a single-segment
 * route answers only the single-route probe and a relative runtimeUrl then
 * throws at submit; see the declarative-gen-ui route (README §9.19).
 */
const agents = {
  [OPEN_GEN_UI_AGENT_ID]: new HttpAgent({
    url: `${AGENT_URL}/${OPEN_GEN_UI_AGENT_ID}`,
  }),
};

const LICENSE_TOKEN = process.env.COPILOTKIT_LICENSE_TOKEN;

const runtime = new CopilotRuntime({
  agents,
  openGenerativeUI: {
    agents: [OPEN_GEN_UI_AGENT_ID],
  },
  runner: new InMemoryAgentRunner(),
  ...(LICENSE_TOKEN ? { licenseToken: LICENSE_TOKEN } : {}),
});

const handler = createCopilotRuntimeHandler({
  runtime,
  basePath: "/api/copilotkit-ogui",
});

export { handler as GET, handler as POST, handler as PATCH, handler as DELETE };
