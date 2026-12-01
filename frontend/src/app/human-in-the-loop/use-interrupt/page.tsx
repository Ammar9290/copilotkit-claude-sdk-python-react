import { RouteHeader } from "@/components/route-header";
import { SourceCode } from "@/components/source-code";
import { CodeBlock, Callout, Panel, TryIt } from "@/components/ui";

const USE_INTERRUPT = `// The doc's literal useInterrupt code. It fires when the AGENT emits an
// interrupt — a RUN_FINISHED with outcome.type "interrupt" (standard flow), or
// a custom on_interrupt event (LangGraph). ClaudeAgentAdapter emits neither,
// so this path stays dormant here; the demo uses useHumanInTheLoop instead.
useInterrupt({
  agentId: "gen-ui-interrupt",
  renderInChat: true,
  render: ({ event, resolve }) => {
    const raw = event.value ?? {};
    const payload = (typeof raw === "string" ? JSON.parse(raw) : raw) as {
      topic?: string; attendee?: string; slots?: TimeSlot[];
    };
    const slots = payload.slots?.length ? payload.slots : generateFallbackSlots();
    return (
      <TimePickerCard
        topic={payload.topic ?? "a call"}
        attendee={payload.attendee}
        slots={slots}
        onSubmit={(result) => setTimeout(() => resolve(result), 500)}
      />
    );
  },
});`;

const FLOWS = `// useInterrupt handles two kinds of interrupt; the agent framework picks which.
// Standard flow  — RUN_FINISHED, outcome.type === "interrupt", outcome.interrupts[]
//   render props: interrupt, interrupts, resolve(payload?, id?), cancel(id?)
// Custom-event   — on_interrupt event (LangGraph default); interrupt is null,
//   the payload is in event.value, resolve() resumes via forwardedProps.command.
// If both appear on one run, the standard flow wins. The run resumes only once
// every open interrupt has a response (multi-interrupt is addressed by id).`;

export default function Page() {
  return (
    <>
      <RouteHeader path="/human-in-the-loop/use-interrupt" />

      <Panel title="What it demonstrates">
        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          A step that needs a person&apos;s answer before the run continues —
          here, picking a meeting time. The doc&apos;s own guidance: a framework
          that cannot pause a run mid-tool the way LangGraph&apos;s{" "}
          <code>interrupt()</code> does &quot;registers <code>schedule_meeting</code>{" "}
          with <code>useHumanInTheLoop</code> instead&quot; — which is this
          integration. So the demo is a frontend tool: the agent calls{" "}
          <code>schedule_meeting</code>, the picker renders in the chat, and{" "}
          <code>respond(...)</code> returns the choice as the tool result.
        </p>
        <div className="mt-4">
          <TryIt
            prompts={["Book a design review with the platform team."]}
            expect="The agent calls schedule_meeting; a time picker appears inline and the run visibly waits. Pick a slot and the agent confirms the booked time."
            fail="The agent proposes a time in prose without a picker means it did not call the tool — check the tool description and that frontend tools are reaching the model."
          />
        </div>
      </Panel>

      <Panel title="The demo">
        <SourceCode file="frontend/src/app/human-in-the-loop/use-interrupt/demo-chat/page.tsx" />
      </Panel>

      <Panel
        title="The useInterrupt pattern (doc reference — dormant here)"
        description="This is the code the page publishes. It fires on an agent-emitted interrupt, which the Claude adapter does not produce — so it is shown, not wired."
      >
        <CodeBlock code={USE_INTERRUPT} language="tsx" />
        <Callout tone="warn" title="Why useHumanInTheLoop here, not useInterrupt">
          <p className="leading-relaxed">
            <code>useInterrupt</code> needs the agent backend to signal an
            interrupt. The AG-UI Claude adapter has no path to emit one — the
            same reason the backend-tool routes are blocked (README §9.1) — so
            the working checkpoint is a frontend tool. The flow the user sees is
            identical: the agent pauses, the user answers, the agent continues.
          </p>
        </Callout>
      </Panel>

      <Panel
        title="Standard vs. custom-event interrupt flow"
        description="Reference for writing render code against a framework that can emit interrupts."
      >
        <CodeBlock code={FLOWS} language="typescript" />
      </Panel>
    </>
  );
}
