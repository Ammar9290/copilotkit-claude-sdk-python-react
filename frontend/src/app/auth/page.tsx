import { RouteHeader } from "@/components/route-header";
import { CodeBlock, Callout, Panel } from "@/components/ui";

const FRONTEND = `// Pass the token via the headers prop on <CopilotKit>; every request carries it.
<CopilotKit
  runtimeUrl="/api/copilotkit"
  headers={{ Authorization: \`Bearer \${userToken}\` }}
>
  <YourApp />
</CopilotKit>`;

const BACKEND = `// Gate in the onRequest hook — it runs before any agent code, on EVERY route.
const handler = createCopilotRuntimeHandler({
  runtime,
  basePath: "/api/copilotkit",
  hooks: {
    onRequest: ({ request }) => {
      const auth = request.headers.get("authorization");
      if (!auth?.startsWith("Bearer ")) {
        throw new Response(JSON.stringify({ error: "unauthorized" }), {
          status: 401,
          headers: { "content-type": "application/json" },
        });
      }
      const user = verifyJwt(auth.slice("Bearer ".length)); // your validation
      // attach user to request-scoped context here
    },
  },
});`;

export default function Page() {
  return (
    <>
      <RouteHeader path="/auth" />

      <Callout tone="info" title="Reference page">
        <p className="leading-relaxed">
          How a signed-in user&apos;s identity reaches the agent: the frontend
          forwards a token, the backend verifies it before any agent code runs.
          The runtime does not reject anonymous requests on its own — you do, in{" "}
          <code>onRequest</code>.
        </p>
      </Callout>

      <Panel title="Frontend: forward a token">
        <CodeBlock code={FRONTEND} language="tsx" />
      </Panel>

      <Panel
        title="Backend: gate in onRequest"
        description="onRequest is the only hook that runs on every route; it can throw a Response. Remove the header and reload — /api/copilotkit returns 401."
      >
        <CodeBlock code={BACKEND} language="typescript" />
      </Panel>

      <Panel title="Tool gating">
        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          Read the resolved user inside a tool handler and bail if the role does
          not match — raise <code>PermissionError</code> and the agent sees the
          refusal. This composes with{" "}
          <a href="/human-in-the-loop" className="text-[var(--accent)] underline underline-offset-4">Human in the loop</a>:
          gate on auth first, surface a confirmation next, execute last.
        </p>
      </Panel>

      <Panel
        title="Thread authorization"
        description="A verified token does not scope threads by itself; who does depends on your runtime."
      >
        <ul className="space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          <li>
            <code>CopilotRuntime</code> with <code>intelligence</code> → the
            runtime scopes threads, via <code>identifyUser</code> (which{" "}
            <em>names</em> an already-authenticated caller; it does not gate one).
          </li>
          <li>
            Without Intelligence but with <code>identifyUser</code> and the
            in-memory or SQLite runner → the runtime scopes them.
          </li>
          <li>
            Anything else (no <code>identifyUser</code>, a custom runner or store)
            → you own the mapping: keep a <code>thread_owners</code> table and
            enforce it in <code>onBeforeHandler</code>, which sees the{" "}
            <code>threadId</code>. A thread id is a public key, not a secret.
          </li>
        </ul>
      </Panel>

      <Panel title="Security checklist">
        <ul className="space-y-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          <li>Always validate the token on the backend; never trust the frontend&apos;s claim.</li>
          <li>Scope every read and write to the resolved user.</li>
          <li>Authenticate in <code>onRequest</code> — some routes never call <code>identifyUser</code>.</li>
          <li>Bind threads to a user; use HTTPS; don&apos;t log raw tokens.</li>
        </ul>
      </Panel>
    </>
  );
}
