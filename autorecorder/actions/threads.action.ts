/**
 * Rich Threads — `/prebuilt-components/copilot-threads-drawer`,
 * `/headless-threads`.
 *
 * All three are views of ONE thread store: they share the `threads` agent
 * (backend `REGISTRY["threads"]`) and their own runtime at
 * `/api/copilotkit-threads`, which is the only runtime in the app that attaches
 * CopilotKit Intelligence. The reply is never the evidence on these pages —
 * any chat can answer. What has to happen is that the conversation becomes a
 * *thread*: it lands in the list, it can be renamed, and it can be reopened.
 *
 * ── The precondition, checked first ────────────────────────────────────────
 * Without `INTELLIGENCE_API_KEY` the threads runtime silently falls back to SSE
 * (see `frontend/src/app/api/copilotkit-threads/[[...slug]]/route.ts`). The chat
 * still answers, the list stays empty forever, and a recording made that way
 * would pass while showing nothing the page is about. So the handler reads the
 * runtime's own `/info` before typing anything and fails in about a second with
 * the fix spelled out. The drawer additionally needs `licenseStatus: "valid"`,
 * or `<CopilotThreadsDrawer>` renders its locked view over a working store —
 * README §9.12.
 *
 * ── How a thread is recognised ─────────────────────────────────────────────
 * `generateThreadNames` is off on that runtime (README §9.15), and the repo's
 * `useAutoThreadName` hook names each thread from its first user message
 * instead. `threadTitleFor` below mirrors `toThreadTitle` in
 * `frontend/src/lib/use-auto-thread-name.ts`, so the handler knows the exact
 * row text to wait for. If that hook changes, change this with it.
 */

import { type Page } from 'playwright';
import { sleep } from '../core/overlays/cursor';
import { type PageActionHandler, type PageRecordConfig } from '../core/types';
import { SELECTORS } from '../config/selectors.config';
import { countMessages, warmEndpoint } from './agent-run';
import { sendAndWait } from './chat';
import { waitForDomSettled } from './page-ready';
import { clickVisibly, fetchJsonInPage, glideTo, waitUntil } from './ui-helpers';

/** The Intelligence-mode runtime all three routes mount. Not `runtimeWarmPath`. */
export const THREADS_RUNTIME = '/api/copilotkit-threads';

interface RuntimeInfo {
  mode?: string;
  intelligence?: unknown;
  licenseStatus?: string;
}

/** Mirror of `toThreadTitle` in `frontend/src/lib/use-auto-thread-name.ts`. */
export function threadTitleFor(prompt: string): string {
  const flat = prompt
    .replace(/[`*_#>|~[\]()]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  let title = flat.split(' ').slice(0, 6).join(' ');
  if (title.length > 60) title = title.slice(0, 60).trim();
  title = title.replace(/[.,;:!?]+$/, '').trim();
  return title.charAt(0).toUpperCase() + title.slice(1);
}

/**
 * Asserts the threads runtime is really in Intelligence mode.
 * @param needLicence the drawer page also needs a valid licence status.
 */
async function assertIntelligence(page: Page, needLicence: boolean): Promise<void> {
  await warmEndpoint(page, THREADS_RUNTIME);
  const info = await fetchJsonInPage<RuntimeInfo>(page, `${THREADS_RUNTIME}/info`);

  if (!info) {
    throw new Error(
      `${THREADS_RUNTIME}/info did not return JSON, so the threads runtime is not ` +
        `serving. Check the Next dev server log for that route.`,
    );
  }

  const on = Boolean(info.intelligence) || info.mode === 'intelligence';
  if (!on) {
    throw new Error(
      `Rich Threads needs CopilotKit Intelligence, and ${THREADS_RUNTIME}/info reports ` +
        `mode "${info.mode ?? 'unknown'}". Set INTELLIGENCE_API_KEY (and ` +
        `COPILOTKIT_LICENSE_TOKEN) in frontend/.env.local and restart \`npm run dev\`. ` +
        `Not recording a chat-only run: it would pass while the thread store this ` +
        `page is about does not exist.`,
    );
  }

  if (needLicence && info.licenseStatus !== 'valid') {
    throw new Error(
      `${THREADS_RUNTIME}/info reports licenseStatus "${info.licenseStatus ?? 'none'}". ` +
        `<CopilotThreadsDrawer> renders its locked view unless that is "valid", even ` +
        `though threads work — set COPILOTKIT_LICENSE_TOKEN in frontend/.env.local ` +
        `(README §9.12).`,
    );
  }

  console.log(
    `   [Threads] Intelligence is on (licence: ${info.licenseStatus ?? 'n/a'}).`,
  );
}

/**
 * Sends the page's prompt and waits for a NEW auto-named row to appear.
 *
 * Counted rather than merely found: the store is persistent and shared by all
 * three routes, so a re-recording would otherwise find the previous run's row
 * before this run had created anything, and pass on stale evidence.
 */
async function startThread(
  page: Page,
  config: PageRecordConfig,
  countRows: (title: string) => Promise<number>,
): Promise<string> {
  const title = threadTitleFor(config.prompt);
  const before = await countRows(title).catch(() => 0);

  console.log(`   [Threads] Starting a conversation — expecting a new row titled "${title}"...`);
  await sendAndWait(page, config.prompt, { postWaitMs: 1500, label: config.id });

  // The rename is a platform round-trip fired after the first user message
  // lands, so the row can trail the reply by a few seconds.
  const listed = await waitUntil(async () => (await countRows(title)) > before, {
    timeoutMs: 30000,
  });
  if (!listed) {
    throw new Error(
      `The agent answered, but no thread titled "${title}" appeared in the list ` +
        `within 30s. Either the thread was never persisted, or useAutoThreadName ` +
        `did not rename it — check the browser console for a renameThread error.`,
    );
  }
  console.log(`   🎯 The conversation is now a thread: "${title}".`);
  return title;
}

// ── Threads Drawer ─────────────────────────────────────────────────────────

const DRAWER = '[data-testid="copilot-threads-drawer"]';
const DRAWER_LAUNCHER = '[data-testid="copilot-threads-drawer-launcher"]';

const runDrawer: PageActionHandler = async (page, config) => {
  await assertIntelligence(page, true);

  // Collapsed drawers show only a launcher; open it so the list is on camera.
  const drawer = page.locator(DRAWER).first();
  if (!(await drawer.isVisible({ timeout: 3000 }).catch(() => false))) {
    await clickVisibly(page, page.locator(DRAWER_LAUNCHER));
    await waitForDomSettled(page, { settleMs: 500, timeoutMs: 5000 });
  }

  await startThread(page, config, (title) =>
    page.locator(DRAWER).getByText(title, { exact: true }).count(),
  );

  await glideTo(page, page.locator(DRAWER).getByText(threadTitleFor(config.prompt), { exact: true }));
  await sleep(config.waitAfterPromptMs ?? 4000);
};

// ── Headless Threads ───────────────────────────────────────────────────────

const runHeadless: PageActionHandler = async (page, config) => {
  await assertIntelligence(page, false);

  const rowButtons = (title: string) => page.getByRole('button', { name: title, exact: true });
  const renamedRows = () => rowButtons('Renamed').count();

  const title = await startThread(page, config, (t) => rowButtons(t).count());

  // renameThread — the action the prebuilt drawer omits, and the doc's main
  // reason to go headless. The page renames to the literal "Renamed", which
  // earlier runs will also have left behind, hence the count.
  console.log(`   [Threads] Renaming the thread through useThreads().renameThread...`);
  const renamedBefore = await renamedRows();
  const row = rowButtons(title).first().locator('xpath=..');
  if (!(await clickVisibly(page, row.getByRole('button', { name: 'Rename', exact: true })))) {
    throw new Error(`The row for "${title}" rendered no Rename button.`);
  }
  const renamed = await waitUntil(async () => (await renamedRows()) > renamedBefore, {
    timeoutMs: 15000,
  });
  if (!renamed) {
    throw new Error('Clicked Rename, but no row was renamed to "Renamed" within 15s.');
  }
  console.log(`   🎯 Row renamed — the store accepted the write.`);
  await sleep(1500);

  // The repo's two-step reset: startNewThread + a chat remount.
  console.log(`   [Threads] Starting a fresh conversation...`);
  await clickVisibly(page, page.getByRole('button', { name: 'New conversation', exact: true }));
  const fresh = await waitUntil(async () => (await countMessages(page)) === 0, {
    timeoutMs: 10000,
  });
  if (!fresh) {
    throw new Error('"New conversation" left the previous messages on screen.');
  }

  // And back again: selecting the row hands its id to <CopilotChat threadId>.
  console.log(`   [Threads] Reopening the renamed thread...`);
  await clickVisibly(page, page.getByRole('button', { name: 'Renamed', exact: true }));
  const replayed = await waitUntil(async () => (await countMessages(page)) > 0, {
    timeoutMs: 20000,
  });
  if (!replayed) {
    throw new Error('Selected the thread, but its history never replayed into the chat.');
  }
  console.log(`   🎯 History replayed from the thread store.`);
  await glideTo(page, page.locator(SELECTORS.assistantMessage).last());
  await sleep(config.waitAfterPromptMs ?? 4000);
};

const BY_PAGE: Record<string, PageActionHandler> = {
  'prebuilt-components-threads-drawer': runDrawer,
  'headless-threads': runHeadless,
};

export const runThreadsAction: PageActionHandler = async (page, config, rootPath, ctx) => {
  const handler = BY_PAGE[config.id];
  if (!handler) throw new Error(`threads.action has no flow for page id "${config.id}".`);
  await handler(page, config, rootPath, ctx);
};
