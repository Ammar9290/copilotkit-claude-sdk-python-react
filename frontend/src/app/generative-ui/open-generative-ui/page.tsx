import { RouteHeader } from "@/components/route-header";
import { SourceCode, SourceCodeGroup } from "@/components/source-code";
import { CodeBlock, Callout, Panel, TryIt } from "@/components/ui";

const STREAMING = `// The agent generates the tool-call parameters in UX order; the middleware
// parses them incrementally and emits an activity event as each completes:
// 1. placeholderMessages — shown immediately while generating
// 2. css                 — all styles first; the preview starts once CSS is done
// 3. html                — streams live into the preview as it is generated
// 4. jsFunctions         — reusable helpers injected before expressions
// 5. jsExpressions       — executed one by one; the user sees each take effect`;

const SANDBOX_FUNCTIONS = `// Advanced: let the generated UI call functions in your app. Pass an array of
// { name, description, parameters (zod), handler } to openGenerativeUI.sandboxFunctions
// on the provider. The iframe calls Websandbox.connection.remote.<name>(args);
// the handler runs on the host page.
<CopilotKit
  runtimeUrl="/api/copilotkit-ogui"
  agent="open-gen-ui-advanced"
  openGenerativeUI={{ sandboxFunctions: openGenUiSandboxFunctions }}
>
  {children}
</CopilotKit>`;

export default function Page() {
  return (
    <>
      <RouteHeader path="/generative-ui/open-generative-ui" />

      <Panel title="What it demonstrates">
        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          Open Generative UI lets the agent generate complete, sandboxed UI on
          the fly — HTML, CSS and JavaScript — and stream it live into the chat:
          styles apply first, then HTML streams in, then JS expressions run one
          by one. No predefined components, and the generated UI can pull
          Chart.js, D3 or Three.js from a CDN via <code>&lt;script&gt;</code>{" "}
          tags.
        </p>
        <div className="mt-4">
          <TryIt
            prompts={["Build me a simple greeting card."]}
            expect="A sandboxed iframe mounts in the reply and a styled greeting card builds up live — CSS first, then HTML. A chart prompt pulls Chart.js from a CDN and renders an interactive canvas."
            fail="A prose description of a card instead of a rendered one means the model never called generateSandboxedUi — check the agent is forwarding the run's frontend tools (it is, via the adapter) and that the runtime lists this agent under openGenerativeUI.agents."
          />
        </div>
      </Panel>

      <Panel
        title="Why it works here with no backend tool"
        description="generateSandboxedUi is a frontend tool the runtime injects, not a backend tool this repo had to register."
      >
        <Callout tone="info" title="The adapter forwards frontend tools">
          <p className="leading-relaxed">
            The doc warns that an agent renders nothing unless it passes the
            run&apos;s frontend tools to its model. <code>ClaudeAgentAdapter</code>{" "}
            reads <code>input_data.tools</code> and forwards them to Claude on
            every run — the same mechanism behind{" "}
            <a
              href="/frontend-tools"
              className="text-[var(--accent)] underline underline-offset-4"
            >
              Frontend Tools
            </a>{" "}
            and A2UI dynamic-schema — so <code>generateSandboxedUi</code> reaches
            the model and the agent calls it. That is why this route needs no
            backend bridge, unlike the pages whose tools the agent owns.
          </p>
        </Callout>
      </Panel>

      <Panel title="The demo">
        <SourceCode file="frontend/src/app/generative-ui/open-generative-ui/demo-chat/page.tsx" />
      </Panel>

      <Panel
        title="The runtime"
        description="One flag turns it on for the listed agents; the middleware converts their generateSandboxedUi calls into open-generative-ui activity events."
      >
        <SourceCodeGroup
          files={[
            { file: "frontend/src/app/api/copilotkit-ogui/[[...slug]]/route.ts" },
          ]}
        />
      </Panel>

      <Panel title="How streaming works">
        <CodeBlock code={STREAMING} language="typescript" />
      </Panel>

      <Panel
        title="Advanced: sandbox functions (not wired here)"
        description="The doc's second cell lets the generated UI call host-page functions. The runtime config is identical; it is wired entirely on the provider."
      >
        <CodeBlock code={SANDBOX_FUNCTIONS} language="tsx" />
      </Panel>

      <Panel title="The agent">
        <SourceCodeGroup
          files={[{ file: "backend/src/agents/registry.py", region: "registry" }]}
          note="open-gen-ui is the Quickstart adapter with the frontend-tool prompt — the generateSandboxedUi tool is injected by the runtime and forwarded to Claude by the adapter, so no backend tool is registered."
        />
      </Panel>
    </>
  );
}
