// ADDED: verbatim from https://docs.copilotkit.ai/claude-sdk-python/voice
// ("Custom transcription backends", src/lib/transcription-service.ts).
import { TranscriptionServiceOpenAI } from "@copilotkit/voice";
import { OpenAI } from "openai";

const OPENAI_TRANSCRIPTION_URL = "https://api.openai.com/v1";

export function createTranscriptionService(
  env: NodeJS.ProcessEnv = process.env,
): TranscriptionServiceOpenAI | undefined {
  // CHANGED: falls back to OPENAI_API_KEY, the variable this harness's .env
  // already uses; the doc reads only OPENAI_TRANSCRIPTION_API_KEY.
  const apiKey = env.OPENAI_TRANSCRIPTION_API_KEY ?? env.OPENAI_API_KEY;
  if (!apiKey) return undefined;

  return new TranscriptionServiceOpenAI({
    openai: new OpenAI({
      apiKey,
      baseURL: env.OPENAI_TRANSCRIPTION_BASE_URL ?? OPENAI_TRANSCRIPTION_URL,
    }),
  });
}
