import Link from "next/link";

import { RouteHeader } from "@/components/route-header";
import { CodeBlock, Callout, Panel } from "@/components/ui";

const BUILT_IN = `// CopilotKit's Built-in Agent: the runtime hosts the agent and calls the model
// itself (Vercel AI SDK). You configure it in TypeScript on the runtime.
import { BuiltInAgent } from "@copilotkit/runtime/v2";

const agent = new BuiltInAgent({
  model: "anthropic:claude-sonnet-4-6",
  tools: [/* defineTool(...) */],
  mcpServers: [/* { type: "http", url: "..." } */],
});`;

const CLAUDE_SDK = `# This repo instead BRINGS its own agent: a ClaudeAgentAdapter behind FastAPI,
# reached over AG-UI. The Claude Agent SDK drives the Claude CLI subprocess.
adapter = ClaudeAgentAdapter(
    name="claude_agent",
    options={
        "model": os.getenv("ANTHROPIC_MODEL", "claude-opus-4-8"),
        "system_prompt": "You are a helpful assistant embedded in a CopilotKit app.",
        "tools": [],
        "permission_mode": "dontAsk",
        "max_turns": 10,
    },
)`;

export default function Page() {
  return (
    <>
      <RouteHeader path="/agent-capabilities/built-in-agent" />

      <Callout tone="premium" title="A different integration, adapted here">
        <p className="leading-relaxed">
          The &quot;Agent Capabilities&quot; pages document CopilotKit&apos;s{" "}
          <strong>Built-in Agent</strong> — a <em>runtime-hosted</em> agent that
          calls the model directly through the Vercel AI SDK, configured in
          TypeScript. This repo brings its own agent instead (the Claude Agent
          SDK behind AG-UI), so these pages map each Built-in Agent concept to
          its Claude Agent SDK equivalent rather than running the Built-in Agent.
        </p>
      </Callout>

      <Panel title="What the Built-in Agent is">
        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          A ready-made agent CopilotKit runs inside the runtime. You give it a
          model, server tools (<code>defineTool</code>), and MCP servers, and it
          makes the model call and tool loop for you — no separate agent process.
          It is the alternative to the bring-your-own-agent path this repo uses.
        </p>
        <div className="mt-4">
          <CodeBlock code={BUILT_IN} language="typescript" />
        </div>
      </Panel>

      <Panel
        title="The Claude Agent SDK equivalent"
        description="This repo's Quickstart path: one ClaudeAgentAdapter per route, at module scope, over AG-UI."
      >
        <CodeBlock code={CLAUDE_SDK} language="python" />
      </Panel>

      <Panel title="How the concepts line up">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-300 text-left dark:border-slate-700">
                <th className="py-2 pr-4 font-semibold">Built-in Agent</th>
                <th className="py-2 pr-4 font-semibold">Claude Agent SDK (here)</th>
                <th className="py-2 font-semibold">This repo</th>
              </tr>
            </thead>
            <tbody>
              {[
                ["model", "options['model'] / ANTHROPIC_MODEL", "Model Selection →"],
                ["tools: [defineTool(...)]", "create_sdk_mcp_server + tool()", "Server Tools →"],
                ["mcpServers", "options['mcp_servers']", "MCP Servers →"],
                ["maxSteps", "options['max_turns']", "Advanced Configuration →"],
                ["prompt", "options['system_prompt']", "Advanced Configuration →"],
              ].map(([a, b, c]) => (
                <tr key={a} className="border-b border-slate-100 align-top dark:border-slate-800">
                  <td className="py-2 pr-4 font-mono text-xs text-slate-600 dark:text-slate-400">{a}</td>
                  <td className="py-2 pr-4 font-mono text-xs text-slate-700 dark:text-slate-300">{b}</td>
                  <td className="py-2 text-xs text-slate-500 dark:text-slate-400">{c}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-sm text-slate-600 dark:text-slate-400">
          The server-tool and MCP-server concepts are already demonstrated live
          on{" "}
          <Link
            href="/generative-ui/tool-rendering"
            className="text-[var(--accent)] underline underline-offset-4"
          >
            Tool Call Rendering
          </Link>
          , whose <code>get_weather</code> runs through an in-process Claude SDK
          MCP server.
        </p>
      </Panel>
    </>
  );
}
