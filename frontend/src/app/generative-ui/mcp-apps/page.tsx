import { RouteHeader } from "@/components/route-header";
import { CodeBlock, Callout, Panel } from "@/components/ui";

const RUNTIME = `// Add your MCP server to mcpApps.servers on CopilotRuntime. The runtime
// auto-applies the MCP Apps middleware to every registered agent: on each
// MCP tool call it fetches the associated UI resource and emits an activity
// event that the built-in MCPAppsActivityRenderer renders inline in the chat.
const runtime = new CopilotRuntime({
  agents,
  mcpApps: {
    servers: [
      {
        type: "http",
        url: process.env.MCP_SERVER_URL || "https://mcp.excalidraw.com",
        // Always pin a stable serverId. Without it CopilotKit hashes the URL,
        // and a URL change silently breaks restoration of persisted MCP Apps.
        serverId: "excalidraw",
      },
    ],
  },
});`;

const FRONTEND = `// No renderActivityMessages, no useRenderActivityMessage — the provider
// auto-registers the built-in MCPAppsActivityRenderer. A plain <CopilotChat />
// is enough.
return (
  <CopilotKit runtimeUrl="/api/copilotkit-mcp-apps" agent="mcp-apps">
    <CopilotChat agentId="mcp-apps" />
  </CopilotKit>
);`;

const TRANSPORTS = `// HTTP transport
{ type: "http", url: "http://localhost:3101/mcp", serverId: "my-http-server" }

// SSE transport
{ type: "sse", url: "https://mcp.example.com/sse",
  headers: { Authorization: "Bearer token" }, serverId: "my-sse-server" }`;

export default function Page() {
  return (
    <>
      <RouteHeader path="/generative-ui/mcp-apps" />

      <Callout tone="warn" title="Reference page — no live surface here">
        <p className="leading-relaxed">
          MCP Apps renders widgets served by an <strong>external</strong> MCP
          server (for example <code>mcp.excalidraw.com</code>) when the agent
          calls that server&apos;s tools. Wiring it against this repo&apos;s
          Claude Agent SDK backend means giving the agent the external MCP
          server and relying on the runtime middleware intercepting the tool
          call — an external dependency whose live behaviour is not guaranteed
          locally. This route documents the setup rather than running it; the
          code below is the doc&apos;s, verbatim.
        </p>
      </Callout>

      <Panel title="What it is">
        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          MCP Apps are MCP servers that expose tools with associated UI
          resources. When the agent calls one, CopilotKit fetches the resource
          and renders its widget in the chat as a sandboxed iframe — no frontend
          code. Widgets can use HTML/CSS/JS, run isolated, and persist in thread
          history.
        </p>
      </Panel>

      <Panel
        title="Wire the runtime to your MCP server(s)"
        description="The mcpApps.servers config is all you need server-side; the runtime applies the MCP Apps middleware to every registered agent."
      >
        <CodeBlock code={RUNTIME} language="typescript" />
        <Callout tone="info" title="Always pin a serverId">
          <p className="leading-relaxed">
            Without it, CopilotKit hashes the server URL and a URL change (for
            example between environments) silently breaks restoration of MCP
            Apps persisted in earlier conversation threads.
          </p>
        </Callout>
      </Panel>

      <Panel
        title="No frontend renderer needed"
        description="Unlike custom activity types, the MCP Apps renderer is already registered by CopilotKit."
      >
        <CodeBlock code={FRONTEND} language="tsx" />
      </Panel>

      <Panel title="Transport types">
        <CodeBlock code={TRANSPORTS} language="typescript" />
      </Panel>

      <Panel title="Sandboxing (why widgets are safe)">
        <ul className="space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          <li>
            Each widget runs in a sandboxed iframe with an opaque origin: it
            cannot read your page&apos;s cookies, storage or DOM, and cannot use{" "}
            <code>localStorage</code>/<code>sessionStorage</code>/IndexedDB of
            its own.
          </li>
          <li>
            CopilotKit loads the sandbox inline and leaves{" "}
            <code>allow-same-origin</code> off. Only restore it (
            <code>mcpApps=&#123;&#123; allowSameOriginFallback: true &#125;&#125;</code>)
            for widgets you wrote and trust — never for third-party servers.
          </li>
          <li>
            <code>mcpApps.modelContext</code> lets a widget share its state with
            the model via <code>ui/update-model-context</code>. Off by default,
            and only for MCP servers you trust: an untrusted widget could write
            into the agent&apos;s prompt unseen.
          </li>
        </ul>
      </Panel>
    </>
  );
}
