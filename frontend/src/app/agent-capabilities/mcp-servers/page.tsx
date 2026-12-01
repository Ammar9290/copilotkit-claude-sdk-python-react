import Link from "next/link";

import { RouteHeader } from "@/components/route-header";
import { CodeBlock, Callout, Panel } from "@/components/ui";

const BUILT_IN = `// Built-in Agent: connect MCP servers over HTTP or SSE. Tools from all servers
// become available to the agent.
const builtInAgent = new BuiltInAgent({
  model: "anthropic:claude-sonnet-4-6",
  mcpServers: [
    { type: "sse", url: "https://search-mcp.example.com/sse" },
    {
      type: "http",
      url: "https://db-mcp.example.com/mcp",
      headers: { Authorization: \`Bearer \${process.env.DB_MCP_KEY}\` },
    },
  ],
});`;

const CLAUDE_SDK = `# Claude Agent SDK: the adapter takes an mcp_servers dict. The Claude Agent SDK
# supports in-process servers (create_sdk_mcp_server), and external stdio / HTTP /
# SSE servers via a config dict — the same shape the CLI uses.
adapter = build_adapter(
    "my-agent",
    system_prompt,
    mcp_servers={
        # in-process (this repo's weather/flights bridges)
        "weather": weather_mcp_server,
        # external HTTP MCP server
        "search": {"type": "http", "url": "https://search-mcp.example.com/mcp"},
    },
    allowed_tools=["mcp__weather__get_weather", "mcp__search__query"],
)`;

export default function Page() {
  return (
    <>
      <RouteHeader path="/agent-capabilities/mcp-servers" />

      <Callout tone="premium" title="The Claude Agent SDK supports MCP natively">
        <p className="leading-relaxed">
          Where the Built-in Agent takes an <code>mcpServers</code> array, the
          Claude Agent SDK takes an <code>mcp_servers</code> dict on the adapter
          — and supports both in-process servers (the repo&apos;s own bridges)
          and external HTTP/SSE/stdio servers. The live in-process case is on{" "}
          <Link
            href="/generative-ui/tool-rendering"
            className="text-[var(--accent)] underline underline-offset-4"
          >
            Tool Call Rendering
          </Link>
          .
        </p>
      </Callout>

      <Panel title="Built-in Agent: mcpServers (HTTP / SSE)">
        <CodeBlock code={BUILT_IN} language="typescript" />
        <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
          If a server cannot connect, the agent skips it for that run and
          continues with the other tools. Colliding tool names get a per-server
          prefix; a frontend tool keeps its name and the MCP copy is prefixed.
        </p>
      </Panel>

      <Panel
        title="Claude Agent SDK: options['mcp_servers']"
        description="In-process servers from create_sdk_mcp_server, or external servers by config dict. Each exposed tool must be in allowed_tools under its mcp__<server>__<tool> name, because the adapter runs permission_mode dontAsk."
      >
        <CodeBlock code={CLAUDE_SDK} language="python" />
      </Panel>

      <Panel title="Related here">
        <ul className="space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          <li>
            <Link href="/agent-capabilities/server-tools" className="text-[var(--accent)] underline underline-offset-4">
              Server Tools →
            </Link>{" "}
            an in-process MCP server is how this repo defines a backend tool.
          </li>
          <li>
            <Link href="/generative-ui/mcp-apps" className="text-[var(--accent)] underline underline-offset-4">
              MCP Apps →
            </Link>{" "}
            a different feature: MCP servers that also serve <em>UI widgets</em>,
            rendered inline in the chat.
          </li>
        </ul>
      </Panel>
    </>
  );
}
