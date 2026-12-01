/**
 * Cursor-visible interaction with a Playwright `Locator`.
 *
 * Several handlers carry a private `clickWithCursor(page, selector)`. The
 * handlers added for Rich Threads and Components & Surfaces need the same move,
 * but against locators built by role, text or parent relation — "the Rename
 * button in the row whose title is X" — which a selector string cannot express
 * cleanly. These take a `Locator` so the call site can say exactly that.
 *
 * Everything glides the virtual cursor first, so the video shows *what* was
 * clicked rather than a control changing state on its own.
 */

import { type Locator, type Page } from 'playwright';
import { humanClick, humanGlide, sleep } from '../core/overlays/cursor';

/** Glides onto a locator's centre. Returns false when it is not on screen. */
export async function glideTo(
  page: Page,
  target: Locator,
  { timeoutMs = 3000, steps = 20 }: { timeoutMs?: number; steps?: number } = {},
): Promise<boolean> {
  const el = target.first();
  if (!(await el.isVisible({ timeout: timeoutMs }).catch(() => false))) return false;
  await el.scrollIntoViewIfNeeded().catch(() => undefined);
  const box = await el.boundingBox();
  if (!box) return false;
  await humanGlide(page, box.x + Math.min(box.width / 2, 220), box.y + Math.min(box.height / 2, 60), steps);
  return true;
}

/**
 * Glides onto a locator and clicks it the way a person would.
 *
 * Falls back to a direct `click()` when the element has no box (e.g. it is
 * mid-transition), so a cosmetic failure never becomes a functional one.
 *
 * @returns false when the element never became visible — the caller decides
 *   whether that is fatal, because for some pages it is the finding.
 */
export async function clickVisibly(
  page: Page,
  target: Locator,
  { timeoutMs = 5000 }: { timeoutMs?: number } = {},
): Promise<boolean> {
  const el = target.first();
  if (!(await el.isVisible({ timeout: timeoutMs }).catch(() => false))) return false;
  await el.scrollIntoViewIfNeeded().catch(() => undefined);
  const box = await el.boundingBox();
  if (box) {
    await humanGlide(page, box.x + box.width / 2, box.y + box.height / 2, 18);
    await sleep(250);
    await humanClick(page);
  } else {
    await el.click();
  }
  await sleep(400);
  return true;
}

/** Polls until `check` returns true or the timeout lapses. Never throws. */
export async function waitUntil(
  check: () => Promise<boolean>,
  { timeoutMs = 15000, intervalMs = 300 }: { timeoutMs?: number; intervalMs?: number } = {},
): Promise<boolean> {
  const began = Date.now();
  while (Date.now() - began < timeoutMs) {
    if (await check().catch(() => false)) return true;
    await sleep(intervalMs);
  }
  return false;
}

/**
 * GETs a JSON endpoint from inside the page, so it shares the page's origin
 * and cookies. Returns null on any failure — callers turn that into a message
 * that names the endpoint.
 */
export async function fetchJsonInPage<T = unknown>(page: Page, path: string): Promise<T | null> {
  return page
    .evaluate(async (target) => {
      try {
        const res = await fetch(target, { cache: 'no-store' });
        if (!res.ok) return null;
        return (await res.json()) as unknown;
      } catch {
        return null;
      }
    }, path)
    .then((v) => (v ?? null) as T | null)
    .catch(() => null);
}
