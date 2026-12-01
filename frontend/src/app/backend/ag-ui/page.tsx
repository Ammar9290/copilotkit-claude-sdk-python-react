import Link from "next/link";

import { RouteHeader } from "@/components/route-header";
import { CodeBlock, Callout, Panel } from "@/components/ui";

const USE_AGENT = `// useAgent returns the AG-UI AbstractAgent behind your copilot.
import { useEffect } from "react";
import { useAgent } from "@copilotkit/react-core/v2";

function EventLog() {
  const { agent } = useAgent({ agentId: "claude_agent" });
  // agent.messages / agent.state / agent.isRunning

  useEffect(() => {
    const sub = agent.subscribe({
      onTextMessageContentEvent({ textMessageBuffer }) { /* streaming text */ },
      onToolCallEndEvent({ toolCallName, toolCallArgs }) { /* a tool call */ },
      onStateChanged({ agent }) { /* shared state */ },
    });
    return () => sub.unsubscribe();
  }, [agent]);
}`;

const SLOT = `// On the server, CopilotRuntime takes a map of AG-UI AbstractAgent instances.
// This repo registers one HttpAgent per key, each a remote Python agent.
import { CopilotRuntime } from "@copilotkit/runtime/v2";
import { HttpAgent } from "@ag-ui/client";

const runtime = new CopilotRuntime({
  agents: { claude_agent: new HttpAgent({ url: "http://localhost:8000/" }) },
});`;

export default function Page() {
  return (
    <>
      <RouteHeader path="/backend/ag-ui" />

      <Callout tone="info" title="Reference page — and the heart of this repo">
        <p className="leading-relaxed">
          CopilotKit connects any agent that speaks the{" "}
          <a href="https://ag-ui.com" target="_blank" rel="noopener noreferrer" className="text-[var(--accent)] underline underline-offset-4">AG-UI protocol</a>
          : messages, state updates, tool calls and lifecycle events as SSE. This
          whole harness is exactly that — a Python Claude agent reached over
          AG-UI by an <code>HttpAgent</code>.
        </p>
      </Callout>

      <Panel
        title="Accessing the agent with useAgent"
        description="useAgent returns a standard AbstractAgent; subscribe to its event stream. The callback names map directly to AG-UI event types."
      >
        <CodeBlock code={USE_AGENT} language="tsx" />
        <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
          This is how{" "}
          <Link href="/custom-look-and-feel/headless-ui" className="text-[var(--accent)] underline underline-offset-4">Headless UI</Link>{" "}
          and{" "}
          <Link href="/programmatic-control" className="text-[var(--accent)] underline underline-offset-4">Programmatic Control</Link>{" "}
          drive a run with no chat component.
        </p>
      </Panel>

      <Panel
        title="The proxy pattern"
        description="With a runtime, the frontend never talks to the agent directly: it discovers agents through /info and represents each with a proxy implementing the same AbstractAgent interface. agent.runAgent() → runtime POST → agent execution → SSE events back."
      >
        <CodeBlock code={SLOT} language="typescript" />
        <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          <li>The runtime resolves the target agent by id.</li>
          <li>It clones the agent for request isolation and supplies messages, state, and thread context.</li>
          <li><code>AgentRunner</code> executes the agent and receives AG-UI events.</li>
          <li>The runtime encodes them as SSE and streams them to the frontend proxy.</li>
        </ol>
        <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
          The indirection is what lets the runtime add authentication,
          middleware, routing and Intelligence without changing how the frontend
          talks to agents — and lets the backend framework change freely.
        </p>
      </Panel>

      <Panel title="Direct connection (dev only)">
        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          You can register agent instances straight on the provider with{" "}
          <code>agents__unsafe_dev_only</code> and skip the runtime, but then auth
          is yours, runtime middleware does not run, and it is unsupported in
          production. A secured self-managed agent uses{" "}
          <code>selfManagedAgents</code> instead. This repo always goes through
          the runtime.
        </p>
      </Panel>
    </>
  );
}
