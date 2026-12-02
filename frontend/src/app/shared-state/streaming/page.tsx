import { RouteHeader } from "@/components/route-header";
import { SourceCode } from "@/components/source-code";
import { Callout, Panel, TryIt } from "@/components/ui";

export default function Page() {
  return (
    <>
      <RouteHeader path="/shared-state/streaming" />

      <Panel title="What it demonstrates">
        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          One tool argument (write_document.document) is copied into the agent state key document while Claude writes it. useAgent with OnStateChanged re-renders the panel on every token; OnRunStatusChanged drives the LIVE badge.
        </p>
        <div className="mt-4">
          <TryIt
            prompts={["Write a short poem about the sea."]}
            expect="The poem grows line by line in the document panel while the LIVE badge shows; when the run ends the badge reads done."
            fail="The panel stays empty while the chat replies, or the run ends with an error."
          />
        </div>
      </Panel>

      <Panel title="The demo">
        <SourceCode file="frontend/src/app/shared-state/streaming/demo-chat/page.tsx" />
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
