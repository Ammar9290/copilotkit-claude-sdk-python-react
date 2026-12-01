import { RouteHeader } from "@/components/route-header";
import { SourceCode, SourceCodeGroup } from "@/components/source-code";
import { CodeBlock, Callout, Panel, TryIt } from "@/components/ui";

const CLASS_STRING = `// A class string is merged onto the markdown container — restyle the block as a whole.
<CopilotChat
  messageView={{
    assistantMessage: { markdownRenderer: "text-sm leading-7" },
  }}
/>`;

const REPLACE = `// A component replaces the renderer outright. It receives { content, messageId },
// where content is the RAW model markdown — sanitize before rendering as HTML.
const PlainText = ({ content }: { content: string }) => (
  <pre className="whitespace-pre-wrap">{content}</pre>
);

<CopilotChat
  messageView={{ assistantMessage: { markdownRenderer: PlainText } }}
/>;`;

export default function Page() {
  return (
    <>
      <RouteHeader path="/custom-look-and-feel/markdown" />

      <Panel title="What it demonstrates">
        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          The <code>markdownRenderer</code> slot on{" "}
          <code>CopilotChatAssistantMessage</code> wraps{" "}
          <a
            href="https://streamdown.ai"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--accent)] underline underline-offset-4"
          >
            Streamdown
          </a>
          , the renderer for still-streaming markdown. A <em>props</em> override
          sets Streamdown&apos;s <code>components</code> map, swapping the React
          element used for one HTML tag. The demo overrides three —{" "}
          <code>a</code>, <code>h2</code> and <code>code</code> — through{" "}
          <code>messageView.assistantMessage.markdownRenderer.components</code>.
        </p>
        <div className="mt-4">
          <TryIt
            prompts={[
              "Explain what a database index is, and link to a reference.",
            ]}
            expect="The reply's heading carries an accent left-border, any link is the accent underline, and inline code sits on an amber chip — the three component overrides in effect on a streamed answer."
            fail="Default Streamdown styling on all three tags means the components map did not reach the slot. A literal node=[object Object] in the HTML means a component spread node onto its element instead of dropping it."
          />
        </div>
      </Panel>

      <Panel title="The demo">
        <SourceCode file="frontend/src/app/custom-look-and-feel/markdown/demo-chat/page.tsx" />
      </Panel>

      <Panel
        title="The other two levels"
        description="Published on the page and not exercised by the demo: a class string restyles the whole block, and a component replaces Streamdown outright."
      >
        <CodeBlock code={CLASS_STRING} language="tsx" />
        <div className="mt-4">
          <CodeBlock code={REPLACE} language="tsx" />
        </div>
      </Panel>

      <Panel title="Doc-vs-implementation notes">
        <Callout tone="warn" title="Drop node, spread the rest">
          <p className="leading-relaxed">
            Streamdown hands every component a <code>node</code> prop holding
            the parsed syntax-tree node. It is not a DOM attribute, so spreading
            it writes a literal <code>node=&quot;[object Object]&quot;</code>{" "}
            into the HTML. Each override here destructures it out and spreads the
            rest, which for a link is the sanitized{" "}
            <code>href</code>/<code>target</code>/<code>rel</code> — including
            the <code>target=&quot;_blank&quot; rel=&quot;noopener noreferrer&quot;</code>{" "}
            the renderer&apos;s link-hardening already set.
          </p>
          <p className="mt-2 leading-relaxed">
            Replacing a tag replaces, it does not extend: the default component
            carries Streamdown&apos;s own classes and a{" "}
            <code>data-streamdown</code> attribute, so any CSS targeting{" "}
            <code>[data-streamdown=&quot;link&quot;]</code> stops matching once
            you swap the tag.
          </p>
        </Callout>
        <ul className="mt-4 space-y-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          <li>
            <strong>Custom tags are not supported, by design.</strong> The{" "}
            <code>components</code> type only accepts real HTML tag names, so a
            key like <code>&quot;reference-chip&quot;</code> is a compile error;
            and at runtime the renderer sanitizes model output against an HTML
            allowlist before any component mapping, so an unknown tag is stripped
            and its text kept. A non-textual surface in the conversation is what{" "}
            generative UI is for, not a disabled sanitizer.
          </li>
          <li>
            Replacing the renderer with a component means taking over everything
            Streamdown does: parsing half-written markdown without flashing
            broken output, math and syntax highlighting, and sanitizing
            model-generated HTML. The demo takes the <em>components</em> route
            precisely to keep all of that.
          </li>
        </ul>
      </Panel>

      <Panel title="The agent">
        <SourceCodeGroup
          files={[{ file: "backend/src/agents/registry.py", region: "registry" }]}
          note="markdown-rendering is the Quickstart adapter with a prompt that nudges Claude toward a heading, a link and some code, so the three overridden tags actually appear. The slot itself is entirely a frontend concern."
        />
      </Panel>
    </>
  );
}
