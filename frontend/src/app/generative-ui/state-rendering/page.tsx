import { RouteHeader } from "@/components/route-header";
import { SourceCode } from "@/components/source-code";
import { Callout, Panel, TryIt } from "@/components/ui";

export default function Page() {
  return (
    <>
      <RouteHeader path="/generative-ui/state-rendering" />

      <Panel title="What it demonstrates">
        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          A component outside the chat subscribes with useAgent and renders agent.state.document each time it changes. The chat also takes the page's messageView children sample, which renders state.searches next to the messages.
        </p>
        <div className="mt-4">
          <TryIt
            prompts={["Write a short poem about autumn."]}
            expect="The poem appears in the left panel and updates as the agent writes it, and the agent replies in the chat."
            fail="The panel stays empty while the chat replies, or the run ends with an error."
          />
        </div>
      </Panel>

      <Panel title="The demo">
        <SourceCode file="frontend/src/app/generative-ui/state-rendering/demo-chat/page.tsx" />
      </Panel>

      <Panel title="The backend half">
        <Callout tone="info">
          <p className="leading-relaxed">
            The page&apos;s <code>stream_document_state</code> loop runs as
            printed. The Messages API call, run envelope and endpoint around it
            are not published, so they are added (NOT DOC CODE).
          </p>
        </Callout>
        <div className="mt-4 space-y-4">
          <SourceCode file="backend/src/agents/state_streaming_backend.py" />
          <SourceCode file="backend/src/agents/state_streaming_runner.py" />
        </div>
      </Panel>
    </>
  );
}
