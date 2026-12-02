"use client";

import { useState } from "react";

/**
 * The picker the agent's `book_call` tool call renders.
 *
 * The page passes it `topic`, `attendee`, `slots`, `status` and `onSubmit`, and
 * imports a `TimeSlot` type from it — but never publishes the component. Written
 * here from those five props.
 *
 * The buttons gate on the local `picked` value rather than on `status`, so the
 * card cannot resolve the tool call twice even in the window before `status`
 * catches up.
 */

export interface TimeSlot {
  label: string;
  iso: string;
}

// CHANGED: the live doc now publishes the card's props interface. `status` is
// kept optional (doc: required `TimePickerStatus`) because the headless and
// useInterrupt routes have no tool-call status to pass.
export type TimePickerStatus = string;

export interface TimePickerCardProps {
  topic: string;
  attendee?: string;
  slots: TimeSlot[];
  status?: TimePickerStatus;
  onSubmit: (
    result: { chosen_time: string; chosen_label: string } | { cancelled: true },
  ) => void;
}

export function TimePickerCard({
  topic,
  attendee,
  slots,
  onSubmit,
}: TimePickerCardProps) {
  const [picked, setPicked] = useState<string | null>(null);

  // CHANGED: per the doc, each slot calls
  // onSubmit({ chosen_time: s.iso, chosen_label: s.label }).
  const choose = (s: TimeSlot) => {
    if (picked) return;
    setPicked(s.label);
    onSubmit({ chosen_time: s.iso, chosen_label: s.label });
  };

  // ADDED: the doc's "None of these work" button calls onSubmit({ cancelled: true }).
  const cancel = () => {
    if (picked) return;
    setPicked("none");
    onSubmit({ cancelled: true });
  };

  return (
    <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
        {topic}
      </p>
      {attendee && (
        <p className="mt-0.5 text-xs text-slate-500">with {attendee}</p>
      )}

      {picked === "none" ? (
        <p className="mt-3 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
          No time chosen. The agent has the answer.
        </p>
      ) : picked ? (
        <p className="mt-3 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 text-sm text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200">
          Booked for {picked}. The agent has the answer.
        </p>
      ) : (
        <div className="mt-3 grid grid-cols-2 gap-2">
          {slots.map((slot) => (
            <button
              key={slot.iso}
              type="button"
              onClick={() => choose(slot)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] dark:border-slate-700 dark:text-slate-200"
            >
              {slot.label}
            </button>
          ))}
          <button
            type="button"
            onClick={cancel}
            className="col-span-2 rounded-lg border border-dashed border-slate-300 px-3 py-2 text-sm text-slate-600 dark:border-slate-700 dark:text-slate-300"
          >
            None of these work
          </button>
        </div>
      )}
    </div>
  );
}
