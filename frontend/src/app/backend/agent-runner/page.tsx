import { RouteHeader } from "@/components/route-header";
import { CodeBlock, Callout, Panel } from "@/components/ui";

const RUNNERS = `// The runner decides WHERE chat history lives. Configured once on CopilotRuntime.
import { CopilotRuntime, InMemoryAgentRunner } from "@copilotkit/runtime/v2";

const runtime = new CopilotRuntime({
  agents: { /* ... */ },
  runner: new InMemoryAgentRunner(),   // the default — in-process, lost on restart
});

// Durable on one instance:
import { SqliteAgentRunner } from "@copilotkit/sqlite-runner";
new SqliteAgentRunner({ dbPath: "./data/threads.db" });

// Across instances: CopilotKit Intelligence's IntelligenceAgentRunner.`;

const BOUNDS = `// InMemoryAgentRunner is bounded by default so a long-lived server evicts old
// history instead of exhausting the heap. Tune the limits if needed:
new InMemoryAgentRunner({
  maxThreads: 200,          // default 1000 — LRU thread eviction
  maxRunsPerThread: 50,     // default 100  — oldest runs trimmed first
  maxBytes: 128 * 1024 ** 2 // default 512 MiB — the primary ceiling
});`;

export default function Page() {
  return (
    <>
      <RouteHeader path="/backend/agent-runner" />

      <Callout tone="info" title="Reference page">
        <p className="leading-relaxed">
          <code>AgentRunner</code> starts each run, keeps each thread so a client
          can reconnect, and stops a run on demand — four methods (
          <code>run</code>, <code>connect</code>, <code>isRunning</code>,{" "}
          <code>stop</code>) mirroring the runtime&apos;s thread routes. It is a
          TypeScript-runtime concept.
        </p>
      </Callout>

      <Panel
        title="The built-in runners"
        description="InMemoryAgentRunner (default, volatile), SqliteAgentRunner (file-backed, single instance), IntelligenceAgentRunner (cross-instance, auto-wired on an Intelligence runtime)."
      >
        <CodeBlock code={RUNNERS} language="typescript" />
        <Callout tone="warn" title="Runner choice is for self-hosted runtimes only">
          <p className="leading-relaxed">
            An Intelligence runtime auto-wires <code>IntelligenceAgentRunner</code>{" "}
            and rejects a <code>runner</code> of your own — passing one is a type
            error and the constructor throws. This repo&apos;s non-Intelligence
            routes use <code>InMemoryAgentRunner</code>; the threads routes run on
            Intelligence when its key is set.
          </p>
        </Callout>
      </Panel>

      <Panel
        title="Bounding in-memory history"
        description="The default store is bounded; a thread with an active run is never evicted. Whole-thread eviction (maxThreads/maxBytes) drops a thread entirely; run-cap trimming keeps the thread and drops its oldest runs."
      >
        <CodeBlock code={BOUNDS} language="typescript" />
        <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
          Limits are process-global (the last runner constructed with limits
          sets them for all in-memory threads), so configure one consistent set
          per process. For a fast follow-up or a wedged run, opt into{" "}
          <code>onConcurrentRun: &quot;supersede&quot;</code> (default is{" "}
          <code>throw &quot;Thread already running&quot;</code>).
        </p>
      </Panel>

      <Panel title="Persistence beyond one instance">
        <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          Bounding prevents the crash but is not durability. One instance that
          must survive restarts → <code>SqliteAgentRunner</code> (needs the{" "}
          <code>better-sqlite3</code> peer dep and a real <code>dbPath</code>).
          Horizontally scaled → Intelligence&apos;s runner or your own runner over
          a shared datastore, typically by subclassing <code>InMemoryAgentRunner</code>{" "}
          and overriding only <code>run</code>/<code>connect</code>.
        </p>
      </Panel>
    </>
  );
}
