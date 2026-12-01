import Link from "next/link";

import { RouteHeader } from "@/components/route-header";
import { CodeBlock, Callout, Panel } from "@/components/ui";

const FACTORY = `// Factory mode: BuiltInAgent runs YOUR LLM call. You provide a factory that
// calls your backend (AI SDK, TanStack AI, OpenRouter, a custom HTTP API);
// CopilotKit turns the stream into AG-UI events and manages the run.
import { BuiltInAgent } from "@copilotkit/runtime/v2";
import { streamText } from "ai";
import { createOpenAI } from "@ai-sdk/openai";

const openrouter = createOpenAI({
  apiKey: process.env.OPENROUTER_API_KEY,
  baseURL: "https://openrouter.ai/api/v1",
});

const agent = new BuiltInAgent({
  factory: (ctx) =>
    streamText({
      model: openrouter.chat("anthropic/claude-sonnet-4-6"),
      messages: ctx.messages,
      abortSignal: ctx.abortSignal,
    }),
});`;

const HTTP_AGENT = `// This repo's "bring your own backend" is one level out: the agent is a whole
// separate process (the Claude Agent SDK over AG-UI), reached with an HttpAgent.
// No factory — the Python side owns the model call entirely.
const agents = { my_agent: new HttpAgent({ url: "http://localhost:8000/" }) };
const runtime = new CopilotRuntime({ agents });`;

export default function Page() {
  return (
    <>
      <RouteHeader path="/backend/custom-agent" />

      <Callout tone="info" title="Reference page">
        <p className="leading-relaxed">
          &quot;Use any model router&quot; is the Built-in Agent&apos;s{" "}
          <strong>factory mode</strong> — bring your own AI SDK, TanStack AI, or
          any OpenAI-compatible router (OpenRouter, a gateway, Ollama) and let
          CopilotKit wrap the stream. This repo takes the other bring-your-own
          path, so this page contrasts the two.
        </p>
      </Callout>

      <Panel
        title="Simple mode vs factory mode"
        description="Simple mode: pass a model string, tools/MCP/state auto-wired. Factory mode: you own the LLM call and stream, and wire tools yourself."
      >
        <CodeBlock code={FACTORY} language="typescript" />
        <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
          In factory mode the <code>tools</code> array is not read — the factory
          owns the model call, so it converts and passes the tools itself (e.g.{" "}
          <code>convertToolDefinitionsToVercelAITools</code>). Factory mode also
          disables <code>urlDownload</code>; pass <code>createSafeUrlDownload</code>{" "}
          yourself if you need it.
        </p>
      </Panel>

      <Panel
        title="How this repo brings its own backend"
        description="Rather than a factory inside BuiltInAgent, the Claude agent is an external AG-UI server reached by HttpAgent."
      >
        <CodeBlock code={HTTP_AGENT} language="typescript" />
        <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
          Either way the frontend contract is the same AG-UI stream. To write
          your own agent class instead of wrapping a model call, see{" "}
          <Link href="/backend/ag-ui" className="text-[var(--accent)] underline underline-offset-4">
            Connect AG-UI agents
          </Link>
          .
        </p>
      </Panel>
    </>
  );
}
