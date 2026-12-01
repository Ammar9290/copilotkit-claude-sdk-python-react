/**
 * `/generative-ui/open-generative-ui` — the agent streams a sandboxed UI.
 *
 * The demo mounts its own runtime (`/api/copilotkit-ogui`), so the endpoint is
 * warmed first — otherwise the first request pays the cold-start while the
 * recording is already rolling. The agent answers the prompt by calling the
 * runtime-injected `generateSandboxedUi` tool, which the middleware renders as a
 * sandboxed `<iframe>`; the recording waits for that iframe rather than for a
 * text turn, since the generated UI is the evidence.
 */

import { type Page } from 'playwright';
import { sleep } from '../core/overlays/cursor';
import { sendPrompt } from '../core/actions';
import { type PageActionHandler, type PageRecordConfig } from '../core/types';
import { warmEndpoint, waitForAgentTurn } from './agent-run';

const OGUI_RUNTIME = '/api/copilotkit-ogui';

export const runOpenGenUiAction: PageActionHandler = async (
  page: Page,
  config: PageRecordConfig,
) => {
  await warmEndpoint(page, OGUI_RUNTIME);

  console.log(`   [OpenGenUI] Prompting to generate a sandboxed UI...`);
  const baseline = await sendPrompt(page, config.prompt);

  // The generated UI mounts in a sandboxed iframe. Wait for one to appear.
  const iframe = page.locator('iframe').first();
  const appeared = await iframe
    .waitFor({ state: 'visible', timeout: 90000 })
    .then(() => true)
    .catch(() => false);

  if (!appeared) {
    console.warn(
      '   [OpenGenUI] No sandboxed iframe appeared within 90s — the model may ' +
        'have answered in prose instead of calling generateSandboxedUi.',
    );
  } else {
    console.log(`   🎯 Sandboxed UI iframe mounted.`);
  }

  // Let the streamed HTML/CSS/JS settle on screen, then let the final turn land.
  await sleep(4000);
  await waitForAgentTurn(page, {
    baselineCount: baseline,
    postWaitMs: config.waitAfterPromptMs ?? 6000,
    label: config.id,
  });
};
