import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { chromium, expect } from '@playwright/test';
import { createServer } from 'vite';
import { screens } from '../src/rieul/screens.ts';

// Solid's development build catches reactive writes during render that a
// production preview cannot diagnose. Use an isolated Vite cache, so a running
// development server can keep serving the user's workspace during this test.
test('Rieul opens every example from source without Solid diagnostics', { timeout: 90000 }, async () => {
  const cacheDir = await mkdtemp(join(tmpdir(), 'iu-rieul-dev-'));
  let server, browser;
  try {
    server = await createServer({ cacheDir, logLevel: 'error', server: { host: '127.0.0.1', port: 0 } });
    await server.listen();
    browser = await chromium.launch();
    const page = await browser.newPage({ reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', (error) => errors.push([page.url(), error.message]));
    page.on('console', (message) => {
      if (message.type() === 'error' || /^\[[A-Z_]+\]/.test(message.text()))
        errors.push([page.url(), message.text().split('\n')[0]]);
    });
    const url = server.resolvedUrls.local[0] + 'rieul.html';
    for (const [id, name] of screens) {
      await page.goto(url + '#/' + id);
      await expect(page).toHaveTitle(name + ' · Rieul · iu');
      await expect(page.locator('.r-dock')).toBeAttached();
      await page.evaluate(
        () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
      );
    }
    await page.goto(url + '#/files');
    await page.getByRole('button', { name: 'Pane 1 actions' }).click();
    await page.getByRole('menuitem', { name: 'Split right', exact: true }).click();
    await expect(page.getByRole('tablist')).toHaveCount(2);
    assert.deepEqual(errors, []);
  } finally {
    await browser?.close();
    await server?.close();
    await rm(cacheDir, { recursive: true, force: true });
  }
});
