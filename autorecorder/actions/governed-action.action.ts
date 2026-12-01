/**
 * `/human-in-the-loop/governed-actions` — approve a side-effecting action.
 *
 * The agent calls `approve_governed_action` with an action envelope; the card
 * renders inside the assistant message with the tool, the policy reference and
 * the arguments, and the run stays suspended until the user approves. Clicking
 * "Approve and run" is what sends the tool result, so a recording that only
 * sends the prompt shows a stalled run.
 */

import { type Page } from 'playwright';
import { humanClick, humanGlide, sleep } from '../core/overlays/cursor';
import { sendPrompt } from '../core/actions';
import { SELECTORS } from '../config/selectors.config';
import { type PageActionHandler, type PageRecordConfig } from '../core/types';
import { countMessages, waitForAgentTurn } from './agent-run';

const APPROVE = 'button:text-is("Approve and run")';

export const runGovernedAction: PageActionHandler = async (
  page: Page,
  config: PageRecordConfig,
) => {
  console.log(`   [Governed] Prompting to trigger approve_governed_action...`);
  const baseline = await sendPrompt(page, config.prompt);

  const approve = page.locator(APPROVE).first();
  const appeared = await approve
    .waitFor({ state: 'visible', timeout: 60000 })
    .then(() => true)
    .catch(() => false);

  if (!appeared) {
    throw new Error(
      'The approval card never rendered: no "Approve and run" button appeared ' +
        'within 60s. The agent likely answered in prose instead of calling ' +
        'approve_governed_action.',
    );
  }

  // Let the proposed action, reference and arguments sit on screen to read.
  await sleep(3000);

  const box = await approve.boundingBox();
  if (box) {
    console.log(`   🎯 Approving the governed action to resume the run`);
    await humanGlide(page, box.x + box.width / 2, box.y + box.height / 2, 20);
    await sleep(500);
    await humanClick(page);
  } else {
    await approve.click();
  }

  await waitForAgentTurn(page, {
    baselineCount: Math.max(
      baseline,
      (await countMessages(page, SELECTORS.assistantMessage)) - 1,
    ),
    postWaitMs: config.waitAfterPromptMs ?? 4000,
    label: config.id,
  });
};
