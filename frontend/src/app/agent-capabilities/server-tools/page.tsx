import Link from "next/link";

import { RouteHeader } from "@/components/route-header";
import { SourceCode } from "@/components/source-code";
import { CodeBlock, Callout, Panel } from "@/components/ui";

const DEFINE_TOOL = `// Built-in Agent: a backend tool with defineTool(), run on the runtime server.
import { BuiltInAgent, defineTool } from "@copilotkit/runtime/v2";
import { z } from "zod";

const getWeather = defineTool({
  name: "getWeather",
  description: "Get the current weather for a location",
  parameters: z.object({ location: z.string().describe("The location's name") }),
  execute: async ({ location }) => {
    return { temperature: 72, condition: "sunny", location };
  },
});

const builtInAgent = new BuiltInAgent({
  model: "anthropic:claude-sonnet-4-6",
  tools: [getWeather],
  maxSteps: 2,
});`;

const CLAUDE_SDK = `# Claude Agent SDK: a server tool is an in-process MCP server. tool() takes a
# JSON-Schema dict; create_sdk_mcp_server makes it callable; build_adapter passes
# it via mcp_servers, and the prefixed name goes in allowed_tools so dontAsk does
# not deny it. This is exactly the weather bridge below.
from claude_agent_sdk import create_sdk_mcp_server, tool

server = create_sdk_mcp_server(name="weather", tools=[get_weather_tool])
adapter = build_adapter(
    "tool-rendering",
    prompts.TOOL_RENDERING_SYSTEM_PROMPT,
    mcp_servers={"weather": server},
    allowed_tools=["mcp__weather__get_weather"],
)`;

export default function Page() {
  return (
    <>
      <RouteHeader path="/agent-capabilities/server-tools" />

      <Callout tone="premium" title="Adapted from the Built-in Agent's defineTool">
        <p className="leading-relaxed">
          The doc defines server tools with <code>defineTool()</code> on the
          runtime&apos;s Built-in Agent. The Claude Agent SDK has its own
          server-tool primitive — an in-process MCP server from{" "}
          <code>create_sdk_mcp_server</code> — which this repo already uses to
          give its agent a backend tool. This page shows both sides; the live
          demo is{" "}
          <Link
            href="/generative-ui/tool-rendering"
            className="text-[var(--accent)] underline underline-offset-4"
          >
            Tool Call Rendering
          </Link>
          .
        </p>
      </Callout>

      <Panel title="Built-in Agent: defineTool">
        <CodeBlock code={DEFINE_TOOL} language="typescript" />
        <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
          <code>execute</code> runs on the server (secrets, DB, internal
          services); it cannot touch the DOM. For a browser-side action, use a{" "}
          <Link
            href="/frontend-tools"
            className="text-[var(--accent)] underline underline-offset-4"
          >
            frontend tool
          </Link>{" "}
          instead. A server tool wins any name collision with a frontend tool.
        </p>
      </Panel>

      <Panel
        title="Claude Agent SDK: create_sdk_mcp_server"
        description="The same idea, the SDK's own primitive. tool() accepts a JSON-Schema dict; the server is passed through mcp_servers and allow-listed."
      >
        <CodeBlock code={CLAUDE_SDK} language="python" />
      </Panel>

      <Panel
        title="The repo's real server tool"
        description="weather_mcp_server.py — the in-process MCP bridge that gives the Tool Call Rendering agent get_weather. The adapter strips the mcp__weather__ prefix before emitting TOOL_CALL_START, so the page's useRenderTool({ name: 'get_weather' }) matches."
      >
        <SourceCode file="backend/src/agents/weather_mcp_server.py" />
      </Panel>
    </>
  );
}
