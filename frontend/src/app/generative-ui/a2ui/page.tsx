import Link from "next/link";

import { RouteHeader } from "@/components/route-header";
import { CodeBlock, Callout, Panel } from "@/components/ui";

const PROVIDER_SETUP = `// Pass an A2UI catalog on the provider (recommended). It enables A2UI and
// injects the A2UI tool into the agent — no \`a2ui\` block on the runtime.
import { CopilotKit } from "@copilotkit/react-core/v2";

<CopilotKit runtimeUrl="/api/copilotkit" a2ui={{ catalog: myCatalog }}>
  {children}
</CopilotKit>;`;

const RUNTIME_SETUP = `// Or enable A2UI on the runtime without a catalog. \`a2ui: {}\` applies the
// middleware; \`injectA2UITool: true\` also injects the render tool.
import { CopilotRuntime, InMemoryAgentRunner } from "@copilotkit/runtime/v2";

const runtime = new CopilotRuntime({
  agents: { default: myAgent },
  a2ui: { injectA2UITool: true },
  runner: new InMemoryAgentRunner(),
});`;

const OPERATIONS = `# The Python SDK's three A2UI operations, plus render()
from copilotkit import a2ui

a2ui.create_surface(surface_id, catalog_id=...)   # 1 — init the surface + catalog
a2ui.update_components(surface_id, components)     # 2 — the component tree (schema)
a2ui.update_data_model(surface_id, {"items": data})  # 3 — data via JSON Pointer paths
a2ui.render(operations=[...])  # wraps in a2ui_operations and serializes`;

const COLORS = `.a2ui-surface {
  --a2ui-color-surface: #fafafa; /* card, modal, chip and button backgrounds */
  --a2ui-color-border: #e5e5e5;  /* borders, tab rule, divider */
  --a2ui-color-muted: #737373;   /* captions and secondary text */
  --a2ui-color-error: #dc2626;   /* validation errors */
  --a2ui-primary-color: #2563eb; /* primary buttons, selected chips, active tab */
}`;

export default function Page() {
  return (
    <>
      <RouteHeader path="/generative-ui/a2ui" />

      <Panel title="What it is">
        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          <a
            href="https://a2ui.org"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--accent)] underline underline-offset-4"
          >
            A2UI
          </a>{" "}
          (Agent-to-UI) is a declarative Generative UI spec: the agent sends a
          JSON schema in place of plain text, and the frontend renders it from a
          catalog of components. This is the overview; the two working demos
          live one level down.
        </p>
      </Panel>

      <Panel
        title="The two approaches"
        description="Both share the same A2UI wire protocol and renderer. The difference is where the schema comes from and how data reaches the client."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Link
            href="/generative-ui/a2ui/dynamic-schema"
            className="block rounded-lg border border-slate-200 p-4 transition-colors hover:border-[var(--accent)] dark:border-slate-800"
          >
            <p className="font-medium text-slate-900 dark:text-slate-100">
              Dynamic Schema →
            </p>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              A secondary LLM generates both the schema and the data. Any UI for
              any prompt.
            </p>
          </Link>
          <Link
            href="/generative-ui/a2ui/fixed-schema"
            className="block rounded-lg border border-slate-200 p-4 transition-colors hover:border-[var(--accent)] dark:border-slate-800"
          >
            <p className="font-medium text-slate-900 dark:text-slate-100">
              Fixed Schema →
            </p>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              The component tree is authored ahead of time as JSON; the agent
              only streams data. Fastest, no LLM schema generation.
            </p>
          </Link>
        </div>
      </Panel>

      <Panel
        title="How it works"
        description="Every surface is assembled from three operations the agent emits and the renderer consumes."
      >
        <CodeBlock code={OPERATIONS} language="python" />
      </Panel>

      <Panel
        title="Setup"
        description="A2UI turns on in one of two ways. Most apps pass a catalog on the provider."
      >
        <CodeBlock code={PROVIDER_SETUP} language="tsx" />
        <div className="mt-4">
          <CodeBlock code={RUNTIME_SETUP} language="typescript" />
        </div>
        <Callout tone="warn" title="Enable one of them">
          <p className="leading-relaxed">
            With neither a catalog on the provider nor <code>a2ui</code> on the
            runtime, A2UI surfaces will not render — the operations fall through
            as plain tool results. The Dynamic Schema route here takes the
            provider-catalog path; Fixed Schema owns a data-only tool with{" "}
            <code>injectA2UITool: false</code>.
          </p>
        </Callout>
      </Panel>

      <Panel
        title="Colors and dark mode"
        description="The basic catalog takes its colors from CSS variables. Set your own on the .a2ui-surface scope; they apply in both light and dark unless you scope them under .dark."
      >
        <CodeBlock code={COLORS} language="css" />
      </Panel>

      <Panel title="Note">
        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          This page uses A2UI v0.9 through the <code>a2ui</code> prop. For A2UI
          1.0 with your own React components — in the chat and in areas of your
          page — see{" "}
          <Link
            href="/generative-ui/components"
            className="text-[var(--accent)] underline underline-offset-4"
          >
            Components and surfaces
          </Link>
          .
        </p>
      </Panel>
    </>
  );
}
