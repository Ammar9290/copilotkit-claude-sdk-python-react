"use client";

import {
  CopilotChat,
  ToolCallStatus,
  useConfigureSuggestions,
  useHumanInTheLoop,
} from "@copilotkit/react-core/v2";
import { z } from "zod";

import { DemoFrame } from "@/components/demo-frame";

import { GovernedActionCard, type GovernedAction } from "../governed-action-card";

const AGENT_ID = "hitl-governed";

const governedActionSchema = z.object({
  id: z.string(),
  summary: z.string(),
  tool: z.string(),
  reference: z.string(),
  verdict: z.enum(["allow", "deny", "require_approval"]),
  arguments: z.record(z.unknown()),
});

/**
 * The doc's "Tool-call approval with useHumanInTheLoop" pattern — the one that
 * works against an LLM-initiated pause. The model asks to call
 * `approve_governed_action` with the action envelope; the card renders; the
 * tool result tells the agent whether it may continue. (The doc's other
 * pattern, inline `useInterrupt`, needs an agent-emitted interrupt and is shown
 * on the notes page as reference.)
 */
export default function Page() {
  return (
    <DemoFrame
      parentPath="/human-in-the-loop/governed-actions"
      subtitle={`agent: ${AGENT_ID}`}
    >
      <Chat />
    </DemoFrame>
  );
}

function Chat() {
  useConfigureSuggestions({
    suggestions: [
      {
        title: "Send an email (needs approval)",
        message:
          "Send an email to priya@acme.com letting her know the Q3 report is ready.",
      },
    ],
    available: "always",
  });

  useHumanInTheLoop<GovernedAction>({
    agentId: AGENT_ID,
    name: "approve_governed_action",
    description:
      "Ask the user to approve a governed side-effect action (sending email, writing a record, calling a write API) before it runs. Build the action envelope with a stable id, a human summary, the tool name, a policy reference, a verdict of 'require_approval', and the action arguments.",
    parameters: governedActionSchema,
    render: ({ args, status, respond }) => {
      if (status !== ToolCallStatus.Executing || !respond || !args) {
        return <></>;
      }
      return (
        <GovernedActionCard
          action={args}
          onApprove={() =>
            respond({
              approved: true,
              actionId: args.id,
              reference: args.reference,
            })
          }
          onReject={() =>
            respond({
              approved: false,
              actionId: args.id,
              reference: args.reference,
            })
          }
          onBlock={() =>
            respond({
              approved: false,
              actionId: args.id,
              reference: args.reference,
            })
          }
        />
      );
    },
  });

  return <CopilotChat agentId={AGENT_ID} className="h-full" />;
}
