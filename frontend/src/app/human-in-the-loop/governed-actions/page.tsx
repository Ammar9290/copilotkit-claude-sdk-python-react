import { RouteHeader } from "@/components/route-header";
import { SourceCode } from "@/components/source-code";
import { Panel, TryIt } from "@/components/ui";

const VERDICTS: [string, string][] = [
  ["allow", "Execute without asking again, optionally showing an audit note."],
  ["deny", "Do not execute. Close the request without asking the user."],
  ["require_approval", "Render the approval card. Execute only if the user approves."],
];

export default function Page() {
  return (
    <>
      <RouteHeader path="/human-in-the-loop/governed-actions" />

      <Panel title="What it demonstrates">
        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          A checkpoint before a side-effecting action runs — sending an email,
          writing a record, calling a write API. The agent proposes an action
          envelope (<em>what</em>, <em>why</em>, the policy <em>reference</em>,
          and <em>what happens next</em>); the UI gates it; the result tells the
          agent whether it may continue. The working demo uses the doc&apos;s{" "}
          <code>useHumanInTheLoop</code> pattern — an LLM-initiated pause, which
          is what this framework supports.
        </p>
        <div className="mt-4">
          <TryIt
            prompts={[
              "Send an email to priya@acme.com letting her know the Q3 report is ready.",
            ]}
            expect="An approval card shows the tool, the policy reference, and the exact arguments. Approve and the agent confirms it sent; Reject and the agent replies it did not."
            fail="The agent says it sent the email with no card means it did not call approve_governed_action — check the tool is reaching the model."
          />
        </div>
      </Panel>

      <Panel
        title="Verdict → UI behavior"
        description="The frontend handles each verdict deterministically; only require_approval asks the user."
      >
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-300 text-left dark:border-slate-700">
                <th className="py-2 pr-4 font-semibold">Verdict</th>
                <th className="py-2 font-semibold">UI behavior</th>
              </tr>
            </thead>
            <tbody>
              {VERDICTS.map(([v, b]) => (
                <tr key={v} className="border-b border-slate-100 dark:border-slate-800">
                  <td className="py-2 pr-4 font-mono text-slate-600 dark:text-slate-400">
                    {v}
                  </td>
                  <td className="py-2 text-slate-700 dark:text-slate-300">{b}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <Panel title="The demo (useHumanInTheLoop)">
        <SourceCode file="frontend/src/app/human-in-the-loop/governed-actions/demo-chat/page.tsx" />
      </Panel>

      <Panel title="The approval card">
        <SourceCode file="frontend/src/app/human-in-the-loop/governed-actions/governed-action-card.tsx" />
      </Panel>

      <Panel
        title="The useInterrupt variant (doc reference — dormant here)"
        description="The doc's other pattern models the approval as an interrupt. It reads the action from interrupt.metadata.action or a custom event value, and needs an agent-emitted interrupt the Claude adapter does not produce."
      >
        <SourceCode file="frontend/src/app/human-in-the-loop/governed-actions/governed-action-approval.tsx" />
      </Panel>

      <Panel title="Recommended guardrails">
        <ul className="space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          <li>Check policy on the server before presenting the approval, not only in the browser.</li>
          <li>
            Include a stable <code>action.id</code> and <code>reference</code> so
            an approval cannot be replayed for a different action.
          </li>
          <li>Show the exact action arguments before the user approves.</li>
          <li>Treat <code>deny</code> as terminal; do not execute a denied side effect from a later callback.</li>
          <li>Log the proposal, verdict, user decision, and result so the action is auditable.</li>
        </ul>
      </Panel>
    </>
  );
}
