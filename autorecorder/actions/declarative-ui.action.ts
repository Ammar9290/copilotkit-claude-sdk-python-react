/**
 * `/generative-ui/json-render` and `/generative-ui/hashbrown` — bring-your-own
 * declarative renderers in the assistant-message slot.
 *
 * Neither agent calls a tool. The backend prompts
 * (`backend/src/agents/byoc_json_render_agent.py`,
 * `backend/src/agents/byoc_hashbrown_agent.py`) make Claude reply with a bare
 * JSON object, and the page's `messageView.assistantMessage` slot parses it
 * into components as it streams. So the failure this handler exists to catch is
 * quiet: the model answers in prose (or emits JSON the parser rejects), the
 * slot falls back to a normal bubble, and the page *looks* fine.
 *
 * Evidence is therefore a rendered component, not text:
 *
 *   json-render — `[data-testid="json-render-root"]`, which the slot renders
 *                 only once `parseSpec` accepts a `{ root, elements }` spec
 *                 whose every element is in the three-component catalog.
 *   hashbrown   — a catalog component (`metric-card`, `pie-chart`, `bar-chart`,
 *                 `hashbrown-deal-card`), which only `kit.render` produces.
 *
 * Both slots re-attach `data-testid="copilot-assistant-message"`, so the shared
 * turn detection in `agent-run.ts` works unchanged. Each route mounts its own
 * runtime, warmed here because `runtimeWarmPath` covers only `/api/copilotkit`.
 */

import { type Page } from 'playwright';
import { sleep } from '../core/overlays/cursor';
import { sendPrompt } from '../core/actions';
import { type PageActionHandler, type PageRecordConfig } from '../core/types';
import { waitForAgentTurn, warmEndpoint } from './agent-run';
import { glideTo } from './ui-helpers';

interface Flavour {
  runtime: string;
  evidence: string;
  /** What to tell the reader when nothing rendered. */
  hint: string;
}

const FLAVOURS: Record<string, Flavour> = {
  'generative-ui-json-render': {
    runtime: '/api/copilotkit-declarative-json-render',
    evidence: '[data-testid="json-render-root"]',
    hint:
      'parseSpec rejected the reply — it was prose, or a spec using a type outside ' +
      'MetricCard/BarChart/PieChart. Check BYOC_JSON_RENDER_SYSTEM_PROMPT in ' +
      'backend/src/agents/byoc_json_render_agent.py.',
  },
  'generative-ui-hashbrown': {
    runtime: '/api/copilotkit-declarative-hashbrown',
    evidence:
      '[data-testid="metric-card"], [data-testid="pie-chart"], ' +
      '[data-testid="bar-chart"], [data-testid="hashbrown-deal-card"]',
    hint:
      'useJsonParser never produced a { ui: [...] } value the kit could render. ' +
      'Check BYOC_HASHBROWN_SYSTEM_PROMPT in backend/src/agents/byoc_hashbrown_agent.py.',
  },
};

export const runDeclarativeUiAction: PageActionHandler = async (
  page: Page,
  config: PageRecordConfig,
) => {
  const flavour = FLAVOURS[config.id];
  if (!flavour) throw new Error(`declarative-ui.action has no flavour for "${config.id}".`);

  await warmEndpoint(page, flavour.runtime);

  console.log(`   [Declarative UI] Asking for a dashboard the slot renderer can draw...`);
  const baseline = await sendPrompt(page, config.prompt);

  await waitForAgentTurn(page, {
    baselineCount: baseline,
    evidenceSelector: flavour.evidence,
    // Hashbrown renders nothing until the first parse succeeds, and json-render's
    // root has little text of its own, so the component is the proof.
    requireText: false,
    postWaitMs: 500,
    label: config.id,
  });

  const rendered = page.locator(flavour.evidence);
  if (!(await rendered.first().isVisible({ timeout: 5000 }).catch(() => false))) {
    throw new Error(`The agent replied, but no catalog component rendered. ${flavour.hint}`);
  }

  const count = await rendered.count();
  console.log(`   🎯 ${count} catalog component(s) rendered from the streamed JSON.`);
  // Walk the camera across what was drawn, newest last.
  for (let i = 0; i < Math.min(count, 4); i++) {
    await glideTo(page, rendered.nth(i), { timeoutMs: 1000 });
    await sleep(900);
  }
  await sleep(config.waitAfterPromptMs ?? 4000);
};
