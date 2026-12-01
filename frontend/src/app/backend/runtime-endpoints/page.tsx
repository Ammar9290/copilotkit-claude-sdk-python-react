import { RouteHeader } from "@/components/route-header";
import { CodeBlock, Callout, Panel } from "@/components/ui";

const CURL = `# Probe what the runtime exposes. /info advertises the agents and capabilities.
curl -s http://localhost:3000/api/copilotkit/info | jq

# Multi-route mode (default) serves separate verbs on separate paths:
#   GET  {base}/info                 — agents + capabilities
#   POST {base}/agent/:id/run        — start a run (SSE back)
#   POST {base}/agent/:id/connect    — re-attach to a thread's stream
#   POST {base}/agent/:id/stop       — stop the active run
#   GET  {base}/threads              — list (per user with identifyUser)
#   GET  {base}/threads/:id/messages — history
#   PATCH/DELETE {base}/threads/:id  — rename / delete`;

const MODES = `// Multi-route (default): the catch-all segment is load-bearing.
//   app/api/copilotkit/[[...slug]]/route.ts   ← this repo
// Single-route: one POST carrying a { method, params, body } envelope.
const handler = createCopilotRuntimeHandler({
  runtime,
  basePath: "/api/copilotkit",
  mode: "single-route",   // the Quickstart's; chat only, no thread REST verbs
});`;

export default function Page() {
  return (
    <>
      <RouteHeader path="/backend/runtime-endpoints" />

      <Callout tone="info" title="Reference page">
        <p className="leading-relaxed">
          The HTTP routes the runtime serves. Most apps never call these — the
          frontend proxy does — but they matter when self-hosting behind a proxy
          or debugging a connection with <code>curl</code>.
        </p>
      </Callout>

      <Panel
        title="Multi-route vs single-route mode"
        description="This repo uses multi-route, because the Rich Threads REST verbs (list, rename, archive, delete) and /info each live on their own path."
      >
        <CodeBlock code={MODES} language="typescript" />
        <Callout tone="warn" title="The trap this repo avoids">
          <p className="leading-relaxed">
            The Quickstart ships <code>mode: &quot;single-route&quot;</code> at a
            fixed <code>route.ts</code>. Add threads to that and every thread
            call 404s while <code>/info</code> still returns 200, so the app
            looks connected. A relative <code>runtimeUrl</code> against a
            single-route endpoint is worse — transport resolves to{" "}
            <code>single</code> and chat throws at submit with{" "}
            <code>Failed to construct &apos;URL&apos;</code>. Every runtime route
            here sits at <code>[[...slug]]/route.ts</code> and omits{" "}
            <code>mode</code> (README §9.11, §9.19).
          </p>
        </Callout>
      </Panel>

      <Panel title="The routes, and probing them">
        <CodeBlock code={CURL} language="bash" />
      </Panel>

      <Panel title="Provider / handler pairs and transport">
        <ul className="space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          <li>
            Transport detection probes <code>GET {"{runtimeUrl}"}/info</code> and
            falls back to a single-route <code>POST</code> envelope when it 404s.
            A catch-all handler answers the first probe, so transport lands on{" "}
            <code>rest</code>.
          </li>
          <li>
            Pinning <code>useSingleEndpoint={"{true}"}</code> on the provider
            against a multi-route handler reproduces the same 404-on-threads
            trap, which is why the provider here leaves it unset (<code>auto</code>).
          </li>
        </ul>
      </Panel>
    </>
  );
}
