/**
 * Generative UI · Components and surfaces — the nine `/generative-ui/components/*`
 * routes.
 *
 * Every one mounts `ComponentsProvider` (its own runtime at
 * `/api/copilotkit-components`, `generativeUI: true`) with a page-specific
 * `generativeUI` prop. The runtime turns the catalog into a `render_ui`
 * frontend tool, `ClaudeAgentAdapter` forwards it to Claude like any other
 * frontend tool, and whatever Claude renders is painted by the client as a
 * surface. Nothing on the backend is page-specific beyond the shared
 * `GENERATIVE_UI_SYSTEM_PROMPT` (`backend/src/agents/prompts.py`,
 * `#region components-prompt`).
 *
 * So, as with A2UI, a fluent reply proves nothing. Each flow below asserts the
 * DOM the client renders for a surface — taken from
 * `@copilotkit/react-core/v2/generative-ui`, not guessed:
 *
 *   .a2ui-surface[data-generative-ui-root]   every rendered surface root
 *   [data-generative-ui-chat-surface]        the card wrapping one in the chat
 *   [data-generative-ui-surface="<id>"]      a <GenerativeUISurface id> target
 *                                            outside the chat, once filled
 *
 * …and then the one thing its page adds on top: a named target filled, an
 * override drawn, a function call landing in app state, a theme switch, an
 * agent left out of `agentIds`.
 *
 * These routes are marked `not-started` in nav-config (never run live against
 * the agent), so the selectors here are derived from the installed package and
 * the page sources. Run `npm run doctor:online` and one recording before
 * trusting a green result.
 */

import { type Page } from 'playwright';
import { sleep } from '../core/overlays/cursor';
import { sendPrompt } from '../core/actions';
import { type PageActionHandler, type PageRecordConfig } from '../core/types';
import { SELECTORS } from '../config/selectors.config';
import { waitForAgentTurn, warmEndpoint } from './agent-run';
import { clickVisibly, glideTo, waitUntil } from './ui-helpers';

export const COMPONENTS_RUNTIME = '/api/copilotkit-components';

/** Any rendered generative-UI surface root. */
export const SURFACE = '.a2ui-surface[data-generative-ui-root]';

/** One prompt, one surface. The shared core of every flow below. */
async function promptForSurface(
  page: Page,
  config: PageRecordConfig,
  prompt: string,
  evidence: string = SURFACE,
  sendOpts: { inputSelector?: string; submitSelector?: string; messageSelector?: string } = {},
): Promise<void> {
  const baseline = await sendPrompt(page, prompt, sendOpts);
  await waitForAgentTurn(page, {
    baselineCount: baseline,
    evidenceSelector: evidence,
    // render_ui can be the whole turn; the surface is the answer.
    requireText: false,
    postWaitMs: 500,
    label: config.id,
    ...(sendOpts.messageSelector ? { messageSelector: sendOpts.messageSelector } : {}),
  });

  if (!(await page.locator(evidence).first().isVisible({ timeout: 5000 }).catch(() => false))) {
    throw new Error(
      `The agent replied, but nothing matched "${evidence}" — no surface was ` +
        `rendered, so render_ui was never called (or its output was rejected). ` +
        `Check the surface error log on the page and the browser console.`,
    );
  }
  console.log(`   🎯 Surface rendered.`);
  await glideTo(page, page.locator(evidence).last());
  await sleep(1500);
}

// ── Plain: a catalog on the provider, a surface in the chat ────────────────

const runPlain: PageActionHandler = async (page, config) => {
  await promptForSurface(page, config, config.prompt);
};

// ── Surfaces: a named target outside the chat ──────────────────────────────

const FEATURED_FILLED = `[data-generative-ui-surface="featured"] ${SURFACE}`;

const runSurfaces: PageActionHandler = async (page, config) => {
  console.log(`   [Surfaces] Asking the agent to fill the "featured" target on the page...`);
  await promptForSurface(page, config, config.prompt, FEATURED_FILLED);
};

// ── Standard catalog: the Card override is what has to show ────────────────

/** `MyCard` in standard-catalog/catalog.tsx — the override replacing `Card`. */
const MY_CARD = `${SURFACE} div.rounded-2xl.shadow-sm`;

const runStandardCatalog: PageActionHandler = async (page, config) => {
  await promptForSurface(page, config, config.prompt);
  if (!(await page.locator(MY_CARD).first().isVisible({ timeout: 3000 }).catch(() => false))) {
    throw new Error(
      'A surface rendered, but not through MyCard — the `overrides: { Card }` entry ' +
        'in appUI did not take effect, or the agent drew no Card.',
    );
  }
  console.log(`   🎯 Card drawn by the app's override (MyCard).`);
  await glideTo(page, page.locator(MY_CARD).last());
};

// ── State and actions: a component event must change app state ────────────

const runStateAndActions: PageActionHandler = async (page, config) => {
  await promptForSurface(page, config, config.prompt);

  console.log(`   [State & actions] Clicking "Add to cart" on a rendered ProductCard...`);
  const add = page.locator(SURFACE).getByRole('button', { name: 'Add to cart' });
  if (!(await clickVisibly(page, add))) {
    throw new Error('The surface rendered no ProductCard with an "Add to cart" button.');
  }

  // useGenerativeUIFunction("addToCart") records the call in the page's log,
  // and the bound `inCart` prop on the card follows the cart.
  const called = await waitUntil(
    async () => (await page.getByText(/^addToCart\(/).count()) > 0,
    { timeoutMs: 8000 },
  );
  if (!called) {
    throw new Error(
      'Clicked "Add to cart", but no addToCart(...) call reached the app — the ' +
        'onAddToCart event is not wired to useGenerativeUIFunction.',
    );
  }
  console.log(`   🎯 addToCart reached app state.`);
  await glideTo(page, page.getByText(/^addToCart\(/));
  await sleep(1200);

  const bound = await waitUntil(
    async () => (await page.locator(SURFACE).getByText(/in cart:\s*[1-9]/).count()) > 0,
    { timeoutMs: 5000 },
  );
  if (bound) {
    console.log(`   🎯 The card's bound inCart prop followed the cart.`);
    await glideTo(page, page.locator(SURFACE).getByText(/in cart:\s*[1-9]/));
  } else {
    console.warn(`   ⚠️ The cart changed but no card shows "in cart: 1+" — the bind may be off.`);
  }
};

// ── Theming: flip the switches on a live surface ───────────────────────────

const runTheming: PageActionHandler = async (page, config) => {
  await promptForSurface(page, config, config.prompt);

  const surface = page.locator(SURFACE).last();
  const themeBefore = await surface.getAttribute('data-a2ui-theme').catch(() => null);

  console.log(`   [Theming] .dark ancestor on...`);
  await clickVisibly(page, page.getByLabel('.dark ancestor'));
  await glideTo(page, surface);
  await sleep(1500);

  console.log(`   [Theming] Provider theme off...`);
  await clickVisibly(page, page.getByLabel('Provider theme'));
  const changed = await waitUntil(
    async () => (await page.locator(SURFACE).last().getAttribute('data-a2ui-theme')) !== themeBefore,
    { timeoutMs: 5000 },
  );
  if (changed) {
    console.log(`   🎯 The surface's theme sheet changed with the provider prop.`);
  } else {
    console.warn(`   ⚠️ data-a2ui-theme did not change when the provider theme was switched off.`);
  }
  await glideTo(page, page.locator(SURFACE).last());
  await sleep(1500);

  console.log(`   [Theming] CSS override on — violet accent should now show...`);
  await clickVisibly(page, page.getByLabel('CSS override (.a2ui-surface)'));
  await glideTo(page, page.locator(SURFACE).last());
  await sleep(1500);
};

// ── Transports: same prompt, two agents, only one in agentIds ──────────────

/**
 * The page renders two identical `<CopilotChat>`s. Plain CSS cannot tell them
 * apart by their column titles, so the roots are tagged in DOM order; the
 * selectors handed to `sendPrompt`/`waitForAgentTurn` stay plain CSS, which
 * `agent-run.ts` requires for message selectors.
 */
async function tagColumns(page: Page): Promise<void> {
  await page.evaluate(() => {
    const roots = document.querySelectorAll('[data-testid="copilot-chat"]');
    roots[0]?.setAttribute('data-recorder-column', 'in');
    roots[1]?.setAttribute('data-recorder-column', 'out');
  });
}

function column(name: 'in' | 'out') {
  const scope = `[data-recorder-column="${name}"]`;
  return {
    scope,
    inputSelector: `${scope} [data-testid="copilot-chat-textarea"]`,
    submitSelector: `${scope} [data-testid="copilot-send-button"]`,
    messageSelector: `${scope} ${SELECTORS.assistantMessage}`,
  };
}

const runTransports: PageActionHandler = async (page, config) => {
  await tagColumns(page);
  const inCol = column('in');
  console.log(`   [Transports] Left agent (in agentIds) — expect a surface...`);
  await promptForSurface(page, config, config.prompt, `${inCol.scope} ${SURFACE}`, inCol);

  await tagColumns(page);
  const outCol = column('out');
  console.log(`   [Transports] Right agent (not in agentIds) — same prompt, expect prose only...`);
  const baseline = await sendPrompt(page, config.prompt, outCol);
  await waitForAgentTurn(page, {
    baselineCount: baseline,
    messageSelector: outCol.messageSelector,
    postWaitMs: 500,
    label: `${config.id} (plain)`,
  });

  if ((await page.locator(`${outCol.scope} ${SURFACE}`).count()) > 0) {
    throw new Error(
      'The agent outside agentIds rendered a surface too — the agentIds scope is ' +
        'not being applied, so its runs are still carrying the catalog envelope.',
    );
  }
  console.log(`   🎯 Only the agent in agentIds drew UI.`);
  await glideTo(page, page.locator(outCol.messageSelector).last());
};

const BY_PAGE: Record<string, PageActionHandler> = {
  'generative-ui-components': runPlain,
  'generative-ui-components-surfaces': runSurfaces,
  'generative-ui-components-catalogs': runPlain,
  'generative-ui-components-standard-catalog': runStandardCatalog,
  'generative-ui-components-state-and-actions': runStateAndActions,
  'generative-ui-components-theming': runTheming,
  'generative-ui-components-transports': runTransports,
  'generative-ui-components-markdown-mode': runPlain,
};

export const runComponentsAction: PageActionHandler = async (page, config, rootPath, ctx) => {
  const handler = BY_PAGE[config.id];
  if (!handler) throw new Error(`components.action has no flow for page id "${config.id}".`);
  await warmEndpoint(page, COMPONENTS_RUNTIME);
  await handler(page, config, rootPath, ctx);
  await sleep(config.waitAfterPromptMs ?? 4000);
};
