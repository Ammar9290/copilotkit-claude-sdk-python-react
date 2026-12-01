import { RouteHeader } from "@/components/route-header";
import { CodeBlock, Callout, Panel } from "@/components/ui";

const BUILT_IN = `// Built-in Agent: a "provider:model" string (Vercel AI SDK), or any AI SDK
// LanguageModel instance.
new BuiltInAgent({ model: "anthropic:claude-sonnet-4-6" });
new BuiltInAgent({ model: "openai:gpt-6-luna" });
new BuiltInAgent({ model: openrouter.chat("anthropic/claude-sonnet-4-6") });`;

const CLAUDE_SDK = `# Claude Agent SDK: the model is a ClaudeAgentOptions field. This repo reads it
# from ANTHROPIC_MODEL (default claude-opus-4-8) in build_adapter, so every route
# shares one model; pass a different value to build_adapter to vary it per route.
options = {
    "model": os.getenv("ANTHROPIC_MODEL", "claude-opus-4-8"),
    # ...
}`;

const ENV = `# backend/.env
ANTHROPIC_API_KEY=sk-ant-...
ANTHROPIC_MODEL=claude-opus-4-8   # the Quickstart's current default`;

const ANTHROPIC_MODELS: [string, string][] = [
  ["Claude Opus 4.8", "anthropic:claude-opus-4-8"],
  ["Claude Sonnet 4.6", "anthropic:claude-sonnet-4-6"],
  ["Claude Haiku 4.5", "anthropic:claude-haiku-4-5"],
  ["Claude Sonnet 4.5", "anthropic:claude-sonnet-4-5"],
];

export default function Page() {
  return (
    <>
      <RouteHeader path="/agent-capabilities/model-selection" />

      <Callout tone="premium" title="Two different model layers">
        <p className="leading-relaxed">
          The Built-in Agent resolves a <code>&quot;provider:model&quot;</code>{" "}
          string through the Vercel AI SDK, so it can run OpenAI, Google, MiniMax
          or Anthropic. The Claude Agent SDK is Anthropic-only: the model is a
          plain id on the adapter&apos;s options, which this repo reads from{" "}
          <code>ANTHROPIC_MODEL</code>.
        </p>
      </Callout>

      <Panel title="Built-in Agent: provider:model strings">
        <CodeBlock code={BUILT_IN} language="typescript" />
        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-300 text-left dark:border-slate-700">
                <th className="py-2 pr-4 font-semibold">Anthropic model</th>
                <th className="py-2 font-semibold">Specifier</th>
              </tr>
            </thead>
            <tbody>
              {ANTHROPIC_MODELS.map(([name, spec]) => (
                <tr key={spec} className="border-b border-slate-100 dark:border-slate-800">
                  <td className="py-2 pr-4 text-slate-700 dark:text-slate-300">{name}</td>
                  <td className="py-2 font-mono text-xs text-slate-600 dark:text-slate-400">{spec}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <Panel
        title="Claude Agent SDK: options['model']"
        description="The model id on the adapter. This repo sets it once from the environment."
      >
        <CodeBlock code={CLAUDE_SDK} language="python" />
        <div className="mt-4">
          <CodeBlock code={ENV} language="bash" />
        </div>
      </Panel>

      <Panel title="Per-request model switching">
        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          Neither layer exposes a cloud endpoint for switching model at request
          time. The Built-in Agent can opt in with{" "}
          <code>overridableProperties: [&quot;model&quot;]</code>, after which the
          provider&apos;s <code>properties</code> reach the agent as{" "}
          <code>forwardedProps</code>. This repo&apos;s adapter filters{" "}
          <code>forwardedProps</code> through a whitelist, so a browser-chosen
          model does not reach it — the model stays server-configured, which is
          also the safer default (a browser-set model runs on your keys).
        </p>
      </Panel>
    </>
  );
}
