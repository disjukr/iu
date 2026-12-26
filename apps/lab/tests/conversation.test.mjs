import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chromium, expect } from '@playwright/test';
import { preview } from 'vite';
import { assertExampleFonts } from '../../../scripts/assert-example-fonts.mjs';

test('draft, composition, late responses and reading position', async () => {
  const server = await preview({ configFile: false, preview: { host: '127.0.0.1', port: 0 } });
  let browser;
  try {
    browser = await chromium.launch();
    const page = await browser.newPage({ viewport: { width: 390, height: 820 }, reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', (e) => {
      errors.push(e.message);
      console.log(e.message);
    });
    await page.goto(server.resolvedUrls.local[0]);
    const lab = page.locator('#conversation'),
      draft = lab.getByRole('textbox', { name: 'Message' });
    const click = (name) => lab.getByRole('button', { name, exact: true }).click({ timeout: 3000 });
    await expect(draft).toBeVisible();
    await expect(lab.getByRole('button', { name: 'Send', exact: true })).toBeInViewport({ ratio: 1 });
    await draft.fill('@jo');
    await expect(lab.getByRole('option')).toHaveAccessibleName('최종찬 @jongchan');
    await draft.press('Enter');
    await expect(draft).toHaveValue('@jongchan ');
    await draft.press('Shift+Enter');
    await page.keyboard.insertText('한글');
    await draft.dispatchEvent('compositionstart');
    await draft.press('Enter');
    await draft.dispatchEvent('compositionend');
    await expect(lab.getByRole('article')).toHaveCount(0);
    await click('Fail next send');
    await click('Send');
    await expect(lab.getByRole('alert')).toContainText('could not');
    await expect(draft).toHaveValue(/한글/);
    await assertExampleFonts(page);
    await lab
      .locator('input[type=file]')
      .setInputFiles({ name: 'test.png', mimeType: 'image/png', buffer: Buffer.from('test') });
    await expect(lab.getByText(/Unsupported file/)).toBeVisible();
    await lab
      .locator('input[type=file]')
      .setInputFiles({ name: 'test.txt', mimeType: 'text/plain', buffer: Buffer.from('test') });
    await draft.press('Enter');
    await click('Stop');
    const reply = lab.getByRole('article', { name: 'Assistant' }).first();
    const stopped = await reply.textContent();
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    const log = lab.getByRole('log');
    await log.evaluate((el) => {
      window.entered = [];
      el.addEventListener('transitionrun', (event) => {
        if (event.target.tagName === 'ARTICLE' && event.propertyName === 'translate')
          window.entered.push(event.target.getAttribute('aria-label'));
      });
    });
    await draft.fill('again');
    await draft.press('Enter');
    await expect(lab.getByRole('article')).toHaveCount(4);
    await expect(lab.getByText('Line 12', { exact: false }).last()).toBeVisible();
    assert.equal(await reply.textContent(), stopped);
    await expect(lab.getByText('test.txt')).toBeVisible();
    await expect(log).toHaveAttribute('aria-busy', 'false');
    assert.deepEqual(await page.evaluate(() => window.entered), ['Assistant']);
    await expect
      .poll(() => log.evaluate((el) => el.scrollHeight - el.clientHeight - el.scrollTop))
      .toBeLessThan(3);
    await log.evaluate(async (el) => {
      el.scrollTop = 0;
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    });
    const readingPosition = () =>
      log.evaluate(
        (el) =>
          el.querySelector('article[aria-label=You]').getBoundingClientRect().top -
          el.getBoundingClientRect().top,
      );
    const beforeHistory = await readingPosition();
    await click('Load earlier messages');
    await expect(lab.getByRole('article')).toHaveCount(12);
    await expect.poll(() => log.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
    assert.ok(Math.abs((await readingPosition()) - beforeHistory) < 1);
    assert.deepEqual(await page.evaluate(() => window.entered), ['Assistant']);
    await click('RTL');
    await expect(lab).toHaveAttribute('dir', 'rtl');
    await expect(lab.getByRole('button', { name: 'RTL' })).toHaveAttribute('aria-pressed', 'true');
    await draft.fill('another');
    await draft.press('Enter');
    await click('New messages');
    await click('Stop');
    const scope = lab.getByText('Give the editor read access to Draft 4.');
    await expect(scope).toBeVisible();
    await click('Review draft Approval needed');
    await expect(scope).toBeHidden();
    await click('Review draft Approval needed');
    await expect(scope).toBeVisible();
    const tools = lab.getByRole('group', { name: 'Document review' });
    await tools.getByRole('button', { name: 'Retry', exact: true }).click();
    await expect(tools.getByText('Running')).toBeVisible();
    await expect(tools.getByText('Completed')).toBeVisible();
    await expect(tools.getByText('Approval needed')).toBeVisible();
    await click('Reject');
    await expect(lab.getByText('rejected')).toBeVisible();
    assert.deepEqual(errors, []);
  } finally {
    await browser?.close();
    await new Promise((r) => server.httpServer.close(r));
  }
});
