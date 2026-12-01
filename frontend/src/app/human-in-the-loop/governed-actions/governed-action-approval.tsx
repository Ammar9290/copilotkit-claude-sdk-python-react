"use client";

import { useInterrupt } from "@copilotkit/react-core/v2";

import { GovernedActionCard, type GovernedAction } from "./governed-action-card";

/**
 * The doc's inline `useInterrupt` governed-approval component, kept as
 * reference. It reads the action from either interrupt shape — a standard AG-UI
 * interrupt (`interrupt.metadata.action`) or a custom `on_interrupt` event
 * (`event.value`, JSON). The AG-UI Claude adapter emits neither, so this is not
 * wired to a live route; the working demo uses `useHumanInTheLoop` instead.
 */
export function GovernedActionApproval() {
  useInterrupt({
    render: ({ event, interrupt, resolve, cancel }) => {
      const action = (interrupt?.metadata?.action ??
        parseInterruptValue(event?.value)?.action) as GovernedAction | undefined;

      if (!action) {
        return <></>;
      }

      return (
        <GovernedActionCard
          action={action}
          onApprove={() =>
            resolve({
              approved: true,
              actionId: action.id,
              reference: action.reference,
            })
          }
          onReject={() =>
            resolve({
              approved: false,
              actionId: action.id,
              reference: action.reference,
            })
          }
          onBlock={() => cancel()}
        />
      );
    },
  });

  return null;
}

// A custom-event interrupt can send its value as a JSON string.
function parseInterruptValue(value: unknown): { action?: unknown } | undefined {
  if (typeof value !== "string") {
    return value as { action?: unknown } | undefined;
  }
  try {
    return JSON.parse(value);
  } catch {
    return undefined;
  }
}
