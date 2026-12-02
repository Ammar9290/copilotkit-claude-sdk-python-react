"use client";

import {
  CopilotChat,
  UseAgentUpdate,
  useAgent,
  useConfigureSuggestions,
} from "@copilotkit/react-core/v2";

import { DemoFrame } from "@/components/demo-frame";

/**
 * State Rendering: steps 2-4 of the page (import, subscribe, read
 * `agent.state.document`) verbatim, plus its in-chat `messageView` children
 * sample. The backend is the State Streaming loop the page's snippet names
 * (`agentId: "shared-state-streaming"`).
 */
export default function Page() {
  return (
    <DemoFrame parentPath="/generative-ui/state-rendering" subtitle="agent: shared-state-streaming">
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

  const document = (agent.state as { document?: string }).document ?? "";

  // ADDED: the page's `state` ("Here `state` is `agent.state` from `useAgent`").
  // The streaming agent never writes `searches`, so this list stays empty.
  const state = agent.state as { searches?: { query: string; done: boolean }[] };

  // ADDED: a starter prompt from the page's "To check it".
  useConfigureSuggestions({
    suggestions: [{ title: "Write a short poem", message: "Write a short poem about autumn." }],
    available: "always",
  });

  return (
    <div className="grid h-full grid-cols-1 md:grid-cols-2">
      {/* ADDED: the component that renders the key */}
      <section className="overflow-y-auto border-r border-slate-200 p-6 dark:border-slate-800">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
          agent.state.document {agent.isRunning ? "· updating" : ""}
        </h2>
        <pre data-testid="rendered-document" className="whitespace-pre-wrap font-serif text-base">
          {document || "Ask the agent to write a short poem."}
        </pre>
      </section>
      <CopilotChat
        agentId="shared-state-streaming" // CHANGED: the page's sample uses "sample_agent"
        className="h-full"
        messageView={{
          children: ({ messageElements, interruptElement }) => (
            <div>
              {messageElements}
              {state.searches?.map((search, index) => (
                <div key={index}>{search.done ? "✅" : "❌"} {search.query}</div>
              ))}
              {interruptElement}
            </div>
          ),
        }}
      />
    </div>
  );
}
