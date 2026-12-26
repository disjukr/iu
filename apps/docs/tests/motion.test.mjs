import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chromium, expect } from '@playwright/test';
import { preview } from 'vite';

// Use actual transition events from the production CSS, including short effects
// that may already have finished by the time the next assertion runs.
test('motion preserves focus, handles interrupted exits and respects reduced motion', async () => {
  const server = await preview({ preview: { host: '127.0.0.1', port: 0 } });
  let browser;
  try {
    browser = await chromium.launch();
    const page = await browser.newPage({
      viewport: { width: 390, height: 816 },
      reducedMotion: 'no-preference',
    });
    page.setDefaultTimeout(5000);
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.addInitScript(() => {
      window.transitions = [];
      document.addEventListener('transitionrun', (event) => {
        window.transitions.push([event.target, event.propertyName]);
      });
    });
    const demo = page.locator('.example');
    const button = (name) => demo.getByRole('button', { name, exact: true });
    const visit = async (slug) => {
      await page.goto(server.resolvedUrls.local[0] + '#/components/' + slug);
      await page.locator('main section#' + slug + ' .example').waitFor();
    };
    const moved = async (locator, property, times = 1) => {
      await expect
        .poll(() =>
          locator.evaluate(
            (el, key) => window.transitions.filter(([target, name]) => target === el && name === key).length,
            property,
          ),
        )
        .toBeGreaterThanOrEqual(times);
    };
    const settle = (locator) =>
      locator.evaluate(async (el) => {
        const finite = el
          .getAnimations()
          .filter((a) => a.effect?.getComputedTiming().iterations !== Infinity);
        await Promise.allSettled(finite.map((a) => a.finished));
      });
    for (const [slug, trigger] of [
      ['dialog', 'Open dialog'],
      ['drawer', 'Show filters'],
    ]) {
      await visit(slug);
      const surface = demo.locator('dialog');
      await button(trigger).click();
      await moved(surface, 'translate');
      await settle(surface);
      await page.keyboard.press('Escape');
      await expect(button(trigger)).toBeFocused();
      await expect(surface).toHaveAttribute('inert', '');
      await moved(surface, 'opacity', 2);
      await expect(surface).toBeHidden();
    }
    await visit('popover');
    const popup = demo.locator('[popover]');
    const shortcuts = button('Shortcuts');
    await shortcuts.click();
    await moved(popup, 'opacity');
    await settle(popup);
    await page.keyboard.press('Escape');
    await expect(shortcuts).toBeFocused();
    await shortcuts.press('Enter');
    await settle(popup);
    await expect(demo.getByRole('link')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(popup).toBeHidden();
    await expect(popup.locator('a')).toHaveCount(0);

    await visit('collapsible');
    const panel = demo.locator('[id^="iu-section-"]');
    await button('Details').click();
    await moved(panel, 'grid-template-rows');
    await settle(panel);
    await button('Details').press('Space');
    await expect(panel).toHaveAttribute('inert', '');
    await moved(panel, 'grid-template-rows', 2);
    await expect(panel).toBeHidden();
    await visit('toast');
    await button('Notify').click();
    const toast = demo.locator('[role=status] > div');
    await moved(toast, 'translate');
    await button('Dismiss').press('Escape');
    await expect(toast).toHaveCount(0);
    await button('Notify').click();
    await expect(button('Dismiss')).toBeVisible();

    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const [slug, trigger] of [
      ['drawer', 'Show filters'],
      ['collapsible', 'Details'],
      ['popover', 'Shortcuts'],
      ['loading-overlay', 'Loading'],
      ['skeleton'],
      ['spinner'],
    ]) {
      await visit(slug);
      if (trigger) await button(trigger).click();
      assert.deepEqual(
        await demo.evaluate((el) =>
          el.getAnimations({ subtree: true }).map((a) => a.animationName || a.transitionProperty),
        ),
        [],
        slug,
      );
      if (slug === 'drawer' || slug === 'popover') await page.keyboard.press('Escape');
    }
    assert.deepEqual(errors, []);
  } finally {
    await browser?.close();
    await new Promise((resolve) => server.httpServer.close(resolve));
  }
});
