"use client";

import type { ComponentPropsWithoutRef } from "react";

import { CopilotChat } from "@copilotkit/react-core/v2";

import { DemoFrame } from "@/components/demo-frame";

const AGENT_ID = "markdown-rendering";

/**
 * The doc's "Restyle individual HTML tags" route: a `components` map on the
 * `markdownRenderer` slot swaps the React element rendered for one HTML tag.
 *
 * Each component drops `node` (the parsed syntax-tree node Streamdown passes,
 * which is not a DOM attribute and would print `node="[object Object]"` if
 * spread) and spreads the sanitized rest — the `href`/`target`/`rel` the
 * renderer's link-hardening already set, for the anchor — exactly as the page
 * warns. Replacing a tag drops Streamdown's own classes and `data-streamdown`
 * attribute, so each override restyles from scratch, loudly, to be visible on
 * video.
 */
type TagProps<T extends keyof React.JSX.IntrinsicElements> =
  ComponentPropsWithoutRef<T> & { node?: unknown };

function CustomLink({ node, children, ...props }: TagProps<"a">) {
  void node;
  return (
    <a
      {...props}
      className="font-medium text-[var(--accent)] underline decoration-2 underline-offset-4"
    >
      {children}
    </a>
  );
}

function CustomHeading({ node, children, ...props }: TagProps<"h2">) {
  void node;
  return (
    <h2
      {...props}
      className="mt-4 border-l-4 border-[var(--accent)] pl-2 text-lg font-semibold text-slate-900 dark:text-slate-100"
    >
      {children}
    </h2>
  );
}

function CustomCode({ node, children, ...props }: TagProps<"code">) {
  void node;
  return (
    <code
      {...props}
      className="rounded bg-amber-100 px-1 py-0.5 font-mono text-[0.85em] text-amber-900 dark:bg-amber-500/20 dark:text-amber-200"
    >
      {children}
    </code>
  );
}

export default function Page() {
  return (
    <DemoFrame
      parentPath="/custom-look-and-feel/markdown"
      subtitle={`agent: ${AGENT_ID}`}
    >
      <CopilotChat
        agentId={AGENT_ID}
        className="h-full"
        messageView={{
          assistantMessage: {
            markdownRenderer: {
              components: {
                a: CustomLink,
                h2: CustomHeading,
                code: CustomCode,
              },
            },
          },
        }}
      />
    </DemoFrame>
  );
}
