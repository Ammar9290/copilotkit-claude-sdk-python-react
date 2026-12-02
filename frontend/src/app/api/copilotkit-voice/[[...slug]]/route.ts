import type { NextRequest } from "next/server";
import {
  CopilotRuntime,
  createCopilotRuntimeHandler,
} from "@copilotkit/runtime/v2";
import { HttpAgent } from "@ag-ui/client";

import { createTranscriptionService } from "@/lib/transcription-service";

import { AGENT_URL } from "@/lib/agents";

// The voice route, per https://docs.copilotkit.ai/claude-sdk-python/voice
//
// Three things make it a separate endpoint from /api/copilotkit:
//
//  1. `transcriptionService` only exists on the **v2** runtime. The v1 wrapper
//     (`copilotRuntimeNextJSAppRouterEndpoint`) drops the option, so this uses
//     `createCopilotRuntimeHandler` from @copilotkit/runtime/v2 directly.
//  2. Setting it is what makes the runtime advertise
//     `audioFileTranscriptionEnabled: true` on /info — which is the only
//     reason the chat composer renders a mic button at all.
//  3. The `[[...slug]]` catch-all lets the v2 runtime own its own sub-routing
//     (/info, /agent/:id/run, /transcribe) under this base path, so `basePath`
//     below must match this file's directory.
//
// The agent hop is one longer here than elsewhere: the browser talks to
// /api/copilotkit-voice, and this runtime forwards `voice-demo` runs to the
// Python server's /voice endpoint.

const voiceDemoAgent = new HttpAgent({ url: `${AGENT_URL}/voice` });

// CHANGED: the live doc replaced the inline GuardedOpenAITranscriptionService
// with `createTranscriptionService()` from `@/lib/transcription-service`, which
// returns undefined when no key is set (runtime then hides the mic and
// /transcribe answers 503). Agent wiring stays on this repo's HttpAgent; the
// doc's `createClaudeHttpAgent` is a demo helper not shipped here.

let cachedHandler: ((req: Request) => Promise<Response>) | null = null;

function getHandler(): (req: Request) => Promise<Response> {
  if (cachedHandler) return cachedHandler;

  const runtime = new CopilotRuntime({
    agents: {
      "voice-demo": voiceDemoAgent,
      default: voiceDemoAgent,
    },
    transcriptionService: createTranscriptionService(),
  });

  cachedHandler = createCopilotRuntimeHandler({
    runtime,
    basePath: "/api/copilotkit-voice",
  });
  return cachedHandler;
}

export const POST = (req: NextRequest) => getHandler()(req);
export const GET = (req: NextRequest) => getHandler()(req);
export const PUT = (req: NextRequest) => getHandler()(req);
export const DELETE = (req: NextRequest) => getHandler()(req);
