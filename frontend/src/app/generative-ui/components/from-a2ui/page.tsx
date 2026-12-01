import Link from "next/link";

import { RouteHeader } from "@/components/route-header";
import { CodeBlock, Callout, Panel } from "@/components/ui";

const PROVIDER = `// Provider: a UI instead of a catalog
// Before
<CopilotKit runtimeUrl="/api/copilotkit" a2ui={{ catalog: myCatalog }}>
// After
<CopilotKitProvider runtimeUrl="/api/copilotkit" generativeUI={{ ui: appUI }}>`;

const RUNTIME = `// Runtime: the A2UI option goes away
// Before
const runtime = new CopilotRuntime({
  agents,
  a2ui: { injectA2UITool: false, agents: ["shop"] },
});
// After — a run that carries a catalog gets the render_ui tool and the guide.
// To force or limit it: generativeUI: true, or generativeUI: { agents: ["shop"] }.
const runtime = new CopilotRuntime({ agents });`;

const CATALOG_BEFORE = `// Before — definitions + renderers, bound props declared as unions
import { createCatalog, DynamicStringSchema } from "@copilotkit/a2ui-renderer";

const definitions = {
  Airport: { props: z.object({ code: DynamicStringSchema, city: DynamicStringSchema }) },
  Arrow: { props: z.object({}) },
};
const renderers = { Airport, Arrow };
export const myCatalog = createCatalog(definitions, renderers, {
  catalogId: "acme/flights",
  includeBasicCatalog: true,
});`;

const CATALOG_AFTER = `// After — one entry per component, with a description and plain prop types
import { createGenerativeUI, standardUI } from "@copilotkit/react-core/v2/generative-ui";

export const appUI = createGenerativeUI({
  id: "acme/flights@1",
  extends: [standardUI],
  components: {
    Airport: {
      component: Airport,
      description: "An airport by IATA code, with its city under it.",
      props: z.object({ code: z.string(), city: z.string() }),
    },
    Arrow: { component: Arrow, description: "An arrow between two airports." },
  },
});`;

const USE_1_0_WITH_RENDERER = `// You can also keep the a2ui provider option and opt into the native 1.0 catalog
import { basicCatalogV1 } from "@copilotkit/a2ui-renderer";

<CopilotKit runtimeUrl="/api/copilotkit" a2ui={{ catalog: basicCatalogV1 }}>
  {/* Your app */}
</CopilotKit>`;

const BINDINGS: [string, string][] = [
  ['{ "path": "/total" }', '{ "@path": "/total" }'],
  ["A literal only", 'A literal, { "@path" } or { "@call": "formatCurrency", "args": {…} }, at any depth'],
  ['"text": "Hello" (value elsewhere)', '{ "@call": "formatString", "args": { "value": "Hello ${/user/name}" } }'],
  ['"action": { "name": "buy", "context": {…} }', '"onClick": { "event": { "name": "buy", "userMessage": "Buy it", "context": {…} } } or { "functionCall": { "@call": "addToCart", … } }'],
  ['"children": ["a", "b"]', 'The same, or a template { "componentId": "row", "path": "/items" } with { "@call": "@index" } inside'],
  ["Validation in the agent", '"checks": [{ "condition": { "@call": "email", … }, "message": "…" }]'],
  ["An agent tool call per function", "Not in this version: the agent cannot call renderer functions"],
];

export default function Page() {
  return (
    <>
      <RouteHeader path="/generative-ui/components/from-a2ui" />

      <Panel title="What it is">
        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          A migration map from the <code>a2ui</code> renderer (A2UI v0.9) to the{" "}
          <Link
            href="/generative-ui/components"
            className="text-[var(--accent)] underline underline-offset-4"
          >
            Components and surfaces
          </Link>{" "}
          engine (A2UI 1.0). The idea is the same — the agent writes operations,
          the browser renders your components — but the 1.0 engine adds typed
          catalogs, the standard catalog, page-area targets, two transports,
          browser-computed dynamic values, and agent-callable functions. This is
          reference material, so there is no live surface on this route; the
          working 1.0 demos are under Components and surfaces.
        </p>
      </Panel>

      <Panel
        title="Before and after"
        description="The provider takes a UI instead of a catalog, and the runtime needs no A2UI option."
      >
        <CodeBlock code={PROVIDER} language="tsx" />
        <div className="mt-4">
          <CodeBlock code={RUNTIME} language="typescript" />
        </div>
      </Panel>

      <Panel
        title="Convert a custom catalog"
        description="Definitions + renderers with union-typed bound props become one entry per component with a description and plain prop types."
      >
        <CodeBlock code={CATALOG_BEFORE} language="typescript" />
        <div className="mt-4">
          <CodeBlock code={CATALOG_AFTER} language="typescript" />
        </div>
        <ul className="mt-4 space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          <li>
            <strong>Prop types are plain.</strong> Drop{" "}
            <code>DynamicStringSchema</code> and the unions — the engine resolves
            a literal, a <code>{`{ "@path" }`}</code> binding or a{" "}
            <code>{`{ "@call" }`}</code> function value before your component
            renders, so a component never sees a binding object.
          </li>
          <li>
            <strong>Every component gets a <code>description</code>.</strong> The
            agent reads it to pick components.
          </li>
          <li>
            <strong>The catalog id is <code>id</code>.</strong> The run also
            lists the ids of catalogs in <code>extends</code>, so operations may
            name <code>copilotkit/standard@1</code>; any other is rejected.
          </li>
        </ul>
      </Panel>

      <Panel
        title="Bindings and actions (v0.9 → 1.0)"
        description="The engine takes 1.0 operations only. A v0.9 shape is rejected with a reason that names the 1.0 form, which the agent sees on the next run."
      >
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-300 text-left dark:border-slate-700">
                <th className="py-2 pr-4 font-semibold">v0.9</th>
                <th className="py-2 font-semibold">1.0</th>
              </tr>
            </thead>
            <tbody>
              {BINDINGS.map(([before, after]) => (
                <tr
                  key={before}
                  className="border-b border-slate-100 align-top dark:border-slate-800"
                >
                  <td className="py-2 pr-4 font-mono text-slate-600 dark:text-slate-400">
                    {before}
                  </td>
                  <td className="py-2 font-mono text-slate-700 dark:text-slate-300">
                    {after}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <Panel
        title="Keep the a2ui renderer, opt into 1.0"
        description="You can stay on the a2ui provider option and select the native 1.0 basic catalog without moving to the render_ui contract."
      >
        <CodeBlock code={USE_1_0_WITH_RENDERER} language="tsx" />
        <Callout tone="premium" title="Experimental">
          <p className="leading-relaxed">
            The integration implements A2UI 1.0 as of spec revision{" "}
            <code>cbaa5ee</code> (October 2026); upstream still calls 1.0 a
            candidate. The 1.0 catalog export is conforming, but the runtime
            covers only the supported rows of the doc&apos;s support matrix.
          </p>
        </Callout>
      </Panel>
    </>
  );
}
