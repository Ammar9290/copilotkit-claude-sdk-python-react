"use client";

import { useEffect } from "react";

/**
 * The action envelope and approval card the doc's Governed Action Approval UI
 * uses. The doc's card is styled with shadcn utility classes (text-muted-
 * foreground, bg-muted); this version uses the repo's slate palette so it reads
 * the same in both themes. Shared by the working useHumanInTheLoop demo and the
 * useInterrupt reference component.
 */
export type GovernedAction = {
  id: string;
  summary: string;
  tool: string;
  reference: string;
  verdict: "allow" | "deny" | "require_approval";
  arguments: Record<string, unknown>;
};

export function GovernedActionCard({
  action,
  onApprove,
  onReject,
  onBlock,
}: {
  action: GovernedAction;
  onApprove: () => void;
  onReject: () => void;
  onBlock: () => void;
}) {
  // allow executes immediately; deny is terminal. Only require_approval asks.
  useEffect(() => {
    if (action.verdict === "allow") onApprove();
    if (action.verdict === "deny") onBlock();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [action.id, action.verdict]);

  const status =
    action.verdict === "allow"
      ? "Allowed by policy"
      : action.verdict === "deny"
        ? "Blocked by policy"
        : "User approval required";

  const tone =
    action.verdict === "allow"
      ? "border-emerald-300 text-emerald-800 dark:border-emerald-800 dark:text-emerald-200"
      : action.verdict === "deny"
        ? "border-rose-300 text-rose-800 dark:border-rose-800 dark:text-rose-200"
        : "border-amber-300 text-amber-800 dark:border-amber-800 dark:text-amber-200";

  return (
    <section className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="space-y-1">
        <p className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-medium ${tone}`}>
          {status}
        </p>
        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          {action.summary}
        </h3>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Tool: <code>{action.tool}</code>
        </p>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Reference: <code>{action.reference}</code>
        </p>
      </div>

      <pre className="mt-3 overflow-auto rounded-lg bg-slate-100 p-3 text-xs text-slate-700 dark:bg-slate-800 dark:text-slate-200">
        {JSON.stringify(action.arguments, null, 2)}
      </pre>

      {action.verdict === "require_approval" && (
        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={onApprove}
            className="rounded-lg bg-[var(--accent)] px-3 py-1.5 text-sm font-medium text-white"
          >
            Approve and run
          </button>
          <button
            type="button"
            onClick={onReject}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-700 dark:border-slate-700 dark:text-slate-200"
          >
            Reject
          </button>
        </div>
      )}
    </section>
  );
}
