import { RouteHeader } from "@/components/route-header";
import { SourceCode } from "@/components/source-code";
import { Callout, Panel, TryIt } from "@/components/ui";

export default function Page() {
  return (
    <>
      <RouteHeader path="/human-in-the-loop/headless" />

      <Panel title="What it demonstrates">
        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          The agent&apos;s question answered <em>outside</em> the chat — in a
          dashboard, side panel or modal. The run pauses, a surface beside the
          chat shows the picker, and resolving it resumes the run. No chat needs
          to be mounted for the resolver to work; here one is, only to drive the
          agent.
        </p>
        <div className="mt-4">
          <TryIt
            prompts={["Book a sync with the data team about the Q3 migration."]}
            expect="The chat shows no inline card; instead the left app surface swaps from its empty state to the time picker. Pick a slot and the picker disappears and the agent confirms."
            fail="A card appearing inside the chat means the tool is rendering inline — the headless variant deliberately does not. Nothing happening on the left means the handler's pending state is not reaching the surface."
          />
        </div>
      </Panel>

      <Panel
        title="The demo"
        description="useFrontendTool with a Promise-based handler. The handler stages its payload and resolver in React state; the app surface renders the picker from it; resolving the Promise returns the choice as the tool result."
      >
        <SourceCode file="frontend/src/app/human-in-the-loop/headless/demo-chat/page.tsx" />
      </Panel>

      <Panel title="Doc-vs-implementation notes">
        <Callout tone="warn" title="The doc's primitives snippet is skipped upstream">
          <p className="leading-relaxed">
            The published page replaces its key code with{" "}
            <code>
              snippet skipped: region &apos;headless-promise-primitives&apos;
              missing in claude-sdk-python::interrupt-headless
            </code>
            , then refers to primitives nothing on the page defines. This route
            is built from the page&apos;s prose: a Promise-returning{" "}
            <code>useFrontendTool</code> handler, pending state that drives an
            out-of-chat picker, and a resolver cleared after the user interacts.
            The same gap appears on Programmatic Control.
          </p>
        </Callout>
        <ul className="mt-4 space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          <li>
            A frontend-tool handler works here because the adapter forwards the
            run&apos;s frontend tools to Claude; the doc&apos;s{" "}
            <code>useInterrupt</code> variant would need an agent-emitted
            interrupt the adapter cannot produce.
          </li>
          <li>
            For concurrent tool calls, stage each resolver keyed by tool-call id
            so they do not trample each other — this single-slot demo keeps one
            pending question at a time.
          </li>
        </ul>
      </Panel>
    </>
  );
}
