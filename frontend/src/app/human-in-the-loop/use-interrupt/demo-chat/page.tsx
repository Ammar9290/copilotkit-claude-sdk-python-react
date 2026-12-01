"use client";

import {
  CopilotChat,
  useConfigureSuggestions,
  useHumanInTheLoop,
} from "@copilotkit/react-core/v2";
import { useMemo } from "react";
import { z } from "zod";

import { DemoFrame } from "@/components/demo-frame";

import { TimePickerCard, type TimeSlot } from "../../time-picker-card";

const AGENT_ID = "hitl-interrupt";

/**
 * The "Pausing the Agent for Input" demo.
 *
 * The doc's page frames this as the `useInterrupt` pattern, but says outright
 * that a framework which cannot pause a run mid-tool "registers schedule_meeting
 * with useHumanInTheLoop instead" — which is this integration. So the working
 * demo is a frontend tool: the agent calls `schedule_meeting`, the picker renders
 * in the chat, and `respond(...)` sends the choice back as the tool result. The
 * user sees the same pause-answer-resume flow; only the mechanism differs. The
 * notes page carries the doc's literal `useInterrupt` code for reference.
 */
function buildSlots(now = new Date()): TimeSlot[] {
  const mk = (addDays: number, label: string, h: number, m: number): TimeSlot => {
    const d = new Date(now);
    d.setDate(d.getDate() + addDays);
    d.setHours(h, m, 0, 0);
    const t = d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    return { label: `${label} ${t}`, iso: d.toISOString() };
  };
  return [
    mk(1, "Tomorrow", 10, 0),
    mk(1, "Tomorrow", 14, 0),
    mk(3, "Thursday", 9, 0),
    mk(3, "Thursday", 15, 30),
  ];
}

export default function Page() {
  return (
    <DemoFrame
      parentPath="/human-in-the-loop/use-interrupt"
      subtitle={`agent: ${AGENT_ID}`}
    >
      <Chat />
    </DemoFrame>
  );
}

function Chat() {
  const slots = useMemo(() => buildSlots(), []);

  useConfigureSuggestions({
    suggestions: [
      {
        title: "Book a design review",
        message: "Book a design review with the platform team.",
      },
    ],
    available: "always",
  });

  useHumanInTheLoop<{ topic: string; attendee?: string }>({
    agentId: AGENT_ID,
    name: "schedule_meeting",
    description:
      "Pause and ask the user to pick a time slot for a meeting. The picker presents fixed candidate slots and returns the user's choice to the agent.",
    parameters: z.object({
      topic: z.string().describe("What the meeting is about"),
      attendee: z
        .string()
        .optional()
        .describe("Who the meeting is with, if known"),
    }),
    render: ({ args, status, respond }) => (
      <TimePickerCard
        topic={args?.topic ?? "a meeting"}
        attendee={args?.attendee}
        slots={slots}
        status={status}
        onSubmit={(result) => respond?.(result)}
      />
    ),
  });

  return <CopilotChat agentId={AGENT_ID} className="h-full" />;
}
