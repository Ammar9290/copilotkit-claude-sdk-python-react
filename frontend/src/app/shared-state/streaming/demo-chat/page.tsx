"use client";

import {
  CopilotChat,
  UseAgentUpdate,
  useAgent,
  useConfigureSuggestions,
} from "@copilotkit/react-core/v2";

import { DemoFrame } from "@/components/demo-frame";

/**
 * State Streaming: the page's `useAgent` subscription (verbatim) driving a
 * document panel that grows per token, plus the "LIVE" badge from
 * `agent.isRunning`. The panel and layout are ADDED (the page prints only the
 * hook call); the backend is the page's `stream_document_state` loop.
 */
export default function Page() {
  return (
    <DemoFrame parentPath="/shared-state/streaming" subtitle="agent: shared-state-streaming">
      <Demo />
    </DemoFrame>
  );
}

function Demo() {
  // Subscribe to BOTH state changes and run-status changes. The former
  // drives the per-token document rerender; the latter toggles the
  // "LIVE" badge when the agent starts / stops.
  const { agent } = useAgent({
    agentId: "shared-state-streaming",
    updates: [UseAgentUpdate.OnStateChanged, UseAgentUpdate.OnRunStatusChanged],
  });

  // ADDED: a starter prompt from the page's "Try it".
  useConfigureSuggestions({
    suggestions: [{ title: "Write a short poem", message: "Write a short poem about the sea." }],
    available: "always",
  });

  // ADDED: the panel the page describes ("agent.state.document is just a string").
  const document = (agent.state as { document?: string }).document ?? "";

  return (
    <div className="grid h-full grid-cols-1 md:grid-cols-2">
      <section className="overflow-y-auto border-r border-slate-200 p-6 dark:border-slate-800">
        <div className="mb-3 flex items-center gap-2">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">document</h2>
          {agent.isRunning ? (
            <span data-testid="live-badge" className="rounded bg-rose-600 px-2 py-0.5 text-xs font-bold text-white">
              LIVE
            </span>
          ) : (
            <span data-testid="done-badge" className="rounded bg-slate-200 px-2 py-0.5 text-xs text-slate-600">
              done
            </span>
          )}
        </div>
        <pre data-testid="streamed-document" className="whitespace-pre-wrap font-serif text-base">
          {document || "Ask the agent to write something."}
        </pre>
      </section>
      <CopilotChat agentId="shared-state-streaming" className="h-full" />
    </div>
  );
}
