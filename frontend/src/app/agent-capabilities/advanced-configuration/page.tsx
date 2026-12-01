import { RouteHeader } from "@/components/route-header";
import { SourceCode } from "@/components/source-code";
import { CodeBlock, Callout, Panel } from "@/components/ui";

const BUILT_IN = `// Built-in Agent: a broad options surface (Vercel AI SDK).
new BuiltInAgent({
  model: "anthropic:claude-sonnet-4-6",
  maxSteps: 5,                 // chain tool calls
  toolChoice: "auto",          // "auto" | "required" | "none" | { type, toolName }
  prompt: "You are a support agent...",
  temperature: 0.7,
  maxOutputTokens: 4096,
  providerOptions: {           // provider-specific
    anthropic: { thinking: { type: "adaptive" }, effort: "high" },
  },
  overridableProperties: ["model", "temperature", "prompt"],
});`;

const CLAUDE_SDK = `# Claude Agent SDK: the adapter's ClaudeAgentOptions. The overlap is narrower
# but the load-bearing ones map directly.
options = {
    "model": os.getenv("ANTHROPIC_MODEL", "claude-opus-4-8"),
    "system_prompt": system_prompt,   # ~ prompt
    "max_turns": 10,                  # ~ maxSteps (tool-calling iterations)
    "permission_mode": "dontAsk",     # Claude-SDK-specific: auto-allow tools
    "max_thinking_tokens": 2048,      # ~ providerOptions.anthropic.thinking
    "allowed_tools": ["mcp__weather__get_weather"],  # gate MCP tools under dontAsk
}`;

const MAPPING: [string, string][] = [
  ["maxSteps", "max_turns"],
  ["prompt", "system_prompt"],
  ["providerOptions.anthropic.thinking", "max_thinking_tokens"],
  ["toolChoice / temperature / topP / seed …", "not exposed by the adapter"],
  ["(no equivalent)", "permission_mode, allowed_tools (Claude-SDK-specific)"],
];

export default function Page() {
  return (
    <>
      <RouteHeader path="/agent-capabilities/advanced-configuration" />

      <Callout tone="premium" title="Two option surfaces, partial overlap">
        <p className="leading-relaxed">
          The Built-in Agent exposes the full Vercel AI SDK knob set
          (generation params, tool choice, provider options). The Claude Agent
          SDK adapter exposes a smaller, Claude-shaped set. The ones that carry
          the behaviour — turns, prompt, extended thinking — map directly; the
          fine-grained generation params do not surface through this adapter.
        </p>
      </Callout>

      <Panel title="Built-in Agent options">
        <CodeBlock code={BUILT_IN} language="typescript" />
      </Panel>

      <Panel
        title="Claude Agent SDK adapter options"
        description="What this repo's build_adapter sets, and what you can add per route."
      >
        <CodeBlock code={CLAUDE_SDK} language="python" />
      </Panel>

      <Panel title="How they map">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-300 text-left dark:border-slate-700">
                <th className="py-2 pr-4 font-semibold">Built-in Agent</th>
                <th className="py-2 font-semibold">Claude Agent SDK</th>
              </tr>
            </thead>
            <tbody>
              {MAPPING.map(([a, b]) => (
                <tr key={a} className="border-b border-slate-100 align-top dark:border-slate-800">
                  <td className="py-2 pr-4 font-mono text-xs text-slate-600 dark:text-slate-400">{a}</td>
                  <td className="py-2 font-mono text-xs text-slate-700 dark:text-slate-300">{b}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <Panel
        title="The repo's adapter factory"
        description="build_adapter — the Quickstart's options dict with name, system_prompt, and (for tool routes) mcp_servers / allowed_tools lifted into arguments. max_thinking_tokens is the only generation knob this harness varies, on the two reasoning routes."
      >
        <SourceCode file="backend/src/agents/chat_agents.py" region="build-adapter" />
      </Panel>
    </>
  );
}
