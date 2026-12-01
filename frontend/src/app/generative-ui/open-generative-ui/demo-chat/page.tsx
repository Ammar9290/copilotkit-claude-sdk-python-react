"use client";

import {
  CopilotChat,
  CopilotKitProvider,
  useConfigureSuggestions,
} from "@copilotkit/react-core/v2";

import { DemoFrame } from "@/components/demo-frame";
import { nestedInspectorSetting } from "@/lib/inspector";

const AGENT_ID = "open-gen-ui";

/**
 * The doc's minimal Open Generative UI frontend: a `CopilotKitProvider` pointed
 * at the Open-GenUI runtime and a plain `<CopilotChat />`.
 *
 * The built-in `OpenGenerativeUIActivityRenderer` is auto-registered by the
 * provider, so there is no activity-renderer wiring here. Turning the feature
 * on is the runtime's `openGenerativeUI` flag (see the /api/copilotkit-ogui
 * route); the agent calls the injected `generateSandboxedUi` frontend tool and
 * the middleware streams its HTML/CSS/JS into a sandboxed iframe. The doc's
 * optional `designSkill` / `sandboxFunctions` provider props are left off for
 * the minimal cell.
 */
export default function Page() {
  return (
    <DemoFrame
      parentPath="/generative-ui/open-generative-ui"
      subtitle={`agent: ${AGENT_ID}`}
    >
      <CopilotKitProvider
        runtimeUrl="/api/copilotkit-ogui"
        showDevConsole={nestedInspectorSetting === false ? false : "auto"}
      >
        <Chat />
      </CopilotKitProvider>
    </DemoFrame>
  );
}

function Chat() {
  useConfigureSuggestions({
    suggestions: [
      {
        title: "Greeting card",
        message: "Build me a simple greeting card.",
      },
      {
        title: "A live chart",
        message:
          "Build an interactive bar chart of monthly signups (Jan 40, Feb 55, Mar 72, Apr 90) using Chart.js from a CDN.",
      },
    ],
    available: "always",
  });

  return <CopilotChat agentId={AGENT_ID} className="h-full" />;
}
