"use client";

import {
  CopilotChat,
  useConfigureSuggestions,
  useFrontendTool,
} from "@copilotkit/react-core/v2";
import { useMemo, useState } from "react";
import { z } from "zod";

import { DemoFrame } from "@/components/demo-frame";

import { TimePickerCard, type TimeSlot } from "../../time-picker-card";

const AGENT_ID = "hitl-headless";

type Pending = {
  topic: string;
  attendee?: string;
  resolve: (iso: string) => void;
} | null;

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
    mk(2, "Wednesday", 9, 0),
    mk(2, "Wednesday", 16, 0),
  ];
}

/**
 * Headless Interrupts: the agent's question is answered OUTSIDE the chat.
 *
 * `useFrontendTool`'s handler returns a Promise that stays unresolved until the
 * user picks, so the run suspends. The handler stages its payload and resolver
 * in React state (`pending`), which an app surface beside the chat renders as
 * the picker. Nothing is rendered inline in the transcript — the doc's
 * `render: () => null` idea, here achieved by a plain frontend tool, which
 * draws nothing in chat by default. The doc's own code for this (`region
 * 'headless-promise-primitives'`) is skipped in the published markdown, so this
 * is built from its description.
 */
export default function Page() {
  const slots = useMemo(() => buildSlots(), []);
  const [pending, setPending] = useState<Pending>(null);

  return (
    <DemoFrame
      parentPath="/human-in-the-loop/headless"
      subtitle={`agent: ${AGENT_ID}`}
    >
      <div className="grid h-full grid-cols-1 gap-4 p-4 md:grid-cols-2">
        <section className="flex flex-col rounded-xl border border-slate-200 p-4 dark:border-slate-800">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            App surface (no chat)
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            The agent&apos;s interrupt is resolved here, not in the transcript.
          </p>
          <div className="mt-4 flex flex-1 items-start">
            {pending ? (
              <TimePickerCard
                topic={pending.topic}
                attendee={pending.attendee}
                slots={slots}
                // CHANGED: card now submits the doc's result object; this
                // route's resolver still takes the chosen ISO string.
                onSubmit={(result) =>
                  pending.resolve("cancelled" in result ? "cancelled" : result.chosen_time)
                }
              />
            ) : (
              <p className="text-sm text-slate-400 dark:text-slate-500">
                No pending question. Ask the chat to book a meeting.
              </p>
            )}
          </div>
        </section>

        <div className="min-h-0 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
          <Chat onPending={setPending} />
        </div>
      </div>
    </DemoFrame>
  );
}

function Chat({ onPending }: { onPending: (p: Pending) => void }) {
  useConfigureSuggestions({
    suggestions: [
      {
        title: "Book a sync",
        message: "Book a sync with the data team about the Q3 migration.",
      },
    ],
    available: "always",
  });

  useFrontendTool<{ topic: string; attendee?: string }>({
    agentId: AGENT_ID,
    name: "schedule_meeting",
    description:
      "Pause and ask the user to pick a time slot. The picker is shown outside the chat and the user's choice is returned to the agent.",
    parameters: z.object({
      topic: z.string().describe("What the meeting is about"),
      attendee: z.string().optional().describe("Who it is with, if known"),
    }),
    handler: async (args) =>
      new Promise<string>((resolve) => {
        onPending({
          topic: args.topic,
          attendee: args.attendee,
          resolve: (iso) => {
            // Resolve the run immediately, but keep the picker mounted a moment
            // so its "Booked for …" confirmation is visible before it clears.
            resolve(iso);
            setTimeout(() => onPending(null), 1600);
          },
        });
      }),
  });

  return <CopilotChat agentId={AGENT_ID} className="h-full" />;
}
