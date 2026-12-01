import Link from "next/link";

import { RouteHeader } from "@/components/route-header";
import { SourceCode } from "@/components/source-code";
import { CodeBlock, Callout, Panel } from "@/components/ui";

const MINIMAL = `// The runtime is a server endpoint on your backend (Next.js App Router here).
import {
  CopilotRuntime,
  createCopilotRuntimeHandler,
  InMemoryAgentRunner,
} from "@copilotkit/runtime/v2";

const runtime = new CopilotRuntime({
  agents: { /* your agents */ },
  runner: new InMemoryAgentRunner(),
});

const handler = createCopilotRuntimeHandler({ runtime, basePath: "/api/copilotkit" });

export const GET = handler;
export const POST = handler;
export const PATCH = handler;
export const DELETE = handler;`;

export default function Page() {
  return (
    <>
      <RouteHeader path="/backend/copilot-runtime" />

      <Callout tone="info" title="Reference page">
        <p className="leading-relaxed">
          Backend/runtime documentation, summarized here with the pieces this
          repo actually uses. The live runtime is{" "}
          <code>frontend/src/app/api/copilotkit/[[...slug]]/route.ts</code>.
        </p>
      </Callout>

      <Panel title="What it is">
        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          The trusted server between the frontend and the agents. It keeps API
          keys out of the browser, authenticates callers, applies middleware,
          and routes each chat to the right agent. The Quickstart sets it up; the
          TypeScript runtime is the default and the only one that runs without
          CopilotKit Intelligence.
        </p>
      </Panel>

      <Panel title="Minimal setup" description="A route file plus a provider pointed at its basePath.">
        <CodeBlock code={MINIMAL} language="typescript" />
      </Panel>

      <Panel
        title="Which name identifies an agent"
        description="The frontend addresses an agent by a KEY of the runtime's agents map — not the agent's own name/id. GET {runtimeUrl}/info lists the registered keys."
      >
        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          This repo registers one HttpAgent per key, each pointing at its Python
          agent (<code>{"${AGENT_URL}/${agentId}"}</code>). An agent registered
          as <code>default</code> powers the prebuilt UI without an explicit{" "}
          <code>agentId</code>.
        </p>
      </Panel>

      <Panel
        title="This repo's runtime"
        description="Every runtime route here uses the v2 handler on a [[...slug]] catch-all (multi-route mode), which the thread REST verbs need — see Runtime HTTP endpoints."
      >
        <SourceCode file="frontend/src/app/api/copilotkit/[[...slug]]/route.ts" />
      </Panel>

      <Panel title="What else the runtime provides">
        <ul className="space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          <li>
            <strong>Header forwarding.</strong> It forwards <code>authorization</code>{" "}
            and <code>x-*</code> headers onto the outgoing agent call, minus a
            denylist of proxy/platform headers; tune with <code>forwardHeaders</code>.
          </li>
          <li>
            <strong>Built-in middleware.</strong> <code>a2ui: {"{}"}</code> and{" "}
            <code>mcpApps</code> apply their middleware to every agent from one
            place — see{" "}
            <Link href="/generative-ui/a2ui" className="text-[var(--accent)] underline underline-offset-4">A2UI</Link>{" "}
            and{" "}
            <Link href="/generative-ui/mcp-apps" className="text-[var(--accent)] underline underline-offset-4">MCP Apps</Link>.
          </li>
          <li>
            <strong>Keep-alive.</strong> A <code>: keep-alive</code> SSE comment
            after 15s of silence keeps idle-timeout proxies from dropping a quiet
            run.
          </li>
        </ul>
      </Panel>
    </>
  );
}
