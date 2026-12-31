import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chromium, expect } from '@playwright/test';
import { preview } from 'vite';
import { assertExampleFonts } from '../../../scripts/assert-example-fonts.mjs';

test('docs support independent pages, search, history, and mobile navigation', async () => {
  const server = await preview({ preview: { host: '127.0.0.1', port: 0 } });
  let browser;
  try {
    browser = await chromium.launch();
    const page = await browser.newPage({ permissions: ['clipboard-read', 'clipboard-write'], viewport: { width: 1280, height: 800 } });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const url = server.resolvedUrls.local[0];
    await page.goto(url);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('iu component library');
    const expectGlass = async (surface) => {
      await expect(surface).toHaveCSS('backdrop-filter', 'blur(20px) saturate(1.45)');
      await expect(surface).not.toHaveCSS('box-shadow', 'none');
      await expect(surface).toHaveCSS('border-top-width', '1px');
    };
    await expect(page.locator('.header')).toHaveCSS('backdrop-filter', 'blur(20px)');
    await expectGlass(page.locator('#introduction'));
    const collection = page.getByRole('region', { name: 'Print collection' });
    const overview = page.locator('#introduction');
    const theme = overview.getByRole('button', { name: 'Dark theme' });
    const expand = overview.getByRole('button', { name: 'Expand print' });
    const print = overview.getByRole('link', { name: 'Download print' });
    await expectGlass(overview.locator('.print-tools'));
    await expect(print).toHaveAttribute('download', 'Crossing.svg');
    await collection.getByRole('button', { name: 'Next', exact: true }).press('Enter');
    await expect(print).toHaveAttribute('download', 'The courtyard.svg');
    await theme.press('Space');
    await expand.press('Enter');
    const viewer = overview.getByRole('dialog');
    await expect(viewer).toHaveAccessibleName('The courtyard');
    await expect(viewer).toHaveCSS('color-scheme', 'dark');
    await viewer.getByRole('button', { name: 'Next', exact: true }).press('Enter');
    await expect(viewer).toHaveAccessibleName('Before dawn');
    await page.keyboard.press('Escape');
    await expect(expand).toBeFocused();
    await expect(collection.getByRole('status')).toHaveText('3 / 5');
    await expect(print).toHaveAttribute('download', 'Before dawn.svg');
    const [svg] = await Promise.all([page.waitForEvent('download'), print.click()]);
    assert.equal(svg.suggestedFilename(), 'Before dawn.svg');
    assert.equal(await svg.failure(), null);
    await theme.press('Space');
    for (const width of [320, 390, 720, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      assert.ok(await overview.evaluate(el => el.scrollWidth <= el.clientWidth));
      await expect(collection.getByRole('button', { name: 'Next', exact: true })).toBeInViewport();
    }
    const getStarted = page.getByRole('link', { name: 'Get started', exact: true });
    await expect(getStarted).toHaveAttribute('href', '#/getting-started');
    await getStarted.click();
    await expect(page.locator('#content')).toContainText('pnpm add');
    await expect(page.locator('#content')).not.toContainText('pnpm --filter');
    await expect(page.locator('#content')).toBeFocused();
    const shell = page.getByRole('code').first();
    await expect(shell).toHaveText('pnpm add iu');
    await expect(page.locator('pre.shiki')).toHaveCount(2);
    assert.ok(await shell.locator('span[style*="color"]').count() > 0);
    await expect(page.locator('pre.shiki').nth(1)).toContainText('<Button variant="primary">Continue</Button>');
    const tokenColors = await page.locator('pre.shiki').nth(1).locator('span[style*="color"]').evaluateAll(tokens => [...new Set(tokens.map(token => getComputedStyle(token).color))]);
    assert.ok(tokenColors.length > 1, 'TSX tokens should use syntax colors');
    await page.getByRole('link', { name: /All components/ }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Components');
    await expectGlass(page.locator('.component-list'));
    const filter = page.getByLabel('Find a component');
    const match = page.locator('.component-card');
    await filter.fill('no-such-component');
    await expect(page.getByRole('status')).toHaveText('No matching components.');
    await filter.fill('vertical');
    await expect(match).toHaveCount(1);
    await page.reload();
    await expect(filter).toHaveValue('vertical');
    await expect(match).toHaveCount(1);
    await match.click({ position: { x: (await match.boundingBox()).width - 4, y: 6 } });
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('ButtonGroup');
    await expect(page.getByLabel('Search documentation')).toBeInViewport();
    await expect(page.locator('nav [aria-current="page"]')).toBeInViewport();
    // Focus as soon as the restored catalog appears, before the next paint.
    await page.evaluate(() => {
      const observer = new MutationObserver(() => {
        const search = document.getElementById('component-search');
        if (!search) return;
        observer.disconnect();
        search.focus();
      });
      observer.observe(document.getElementById('content'), { subtree: true, childList: true });
    });
    await page.goBack();
    await expect(filter).toHaveValue('vertical');
    await expect(match).toHaveCount(1);
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => resolve())));
    await expect(filter).toBeFocused();
    await filter.fill('');
    await expect(page).toHaveURL(url + '#/components');
    await page.goForward();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('ButtonGroup');
    await expect(page.locator('#button')).toHaveCount(0);
    await expect(page.getByRole('group', { name: 'File actions' })).toHaveCSS('flex-direction', 'column');
    await page.reload();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('ButtonGroup');
    await page.getByLabel('Search documentation').fill('SUBMIT');
    await expect(page.locator('nav a[href="#/components/button"]')).toBeVisible();
    await expect(page.locator('nav a[href="#/components/button-group"]')).toHaveCount(0);
    await page.getByLabel('Search documentation').fill('no-such-component');
    await expect(page.locator('#docs-navigation').getByRole('status')).toHaveText('No matching documentation.');
    await page.getByLabel('Search documentation').fill('');
    await page.locator('nav a[href="#/components/button"]').click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Button');
    await expect(page.locator('nav a[aria-current="page"]')).toHaveText('Button');
    await expect(page).toHaveTitle('Button — iu');
    await expect(page.locator('pre.shiki')).toHaveCount(2);
    await expect(page.locator('pre.shiki').first()).toContainText('<Button padding="fit" onClick={save}>Save draft</Button>');
    const counter = page.getByRole('button', { name: /Clicks/ });
    await counter.click();
    await expect(page.locator('output')).toHaveText('1');
    await page.getByRole('button', { name: /Dark theme/ }).click();
    await expect.poll(() => page.locator('#button .demo').first().evaluate(el => getComputedStyle(el).backgroundColor)).toBe('rgba(33, 37, 41, 0.78)');
    await expectGlass(page.locator('#button .demo').first());
    await counter.focus();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'Secondary', exact: true })).toHaveCSS('outline-style', 'solid');
    await page.goBack();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('ButtonGroup');
    await page.goForward();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Button');
    for (const route of ['/colors', '/typography', '/api', '/components', '/components/button', '/components/button-group', '/components/code-block', '/components/tooltip', '/components/copy-button', '/components/card']) {
      await page.goto(`${url}#${route}`);
      await page.locator('main h1').waitFor();
      for (const width of [1280, 375]) {
        await page.setViewportSize({ width, height: 800 });
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `${route} overflows at ${width}`);
      }
    }
    await page.goto(`${url}#/components/card`);
    await expect(page.locator('main')).toBeFocused();
    await expectGlass(page.getByText('Current projects', { exact: true }));
    const mutedCard = page.getByText('Archived projects', { exact: true });
    await expect(mutedCard).toHaveCSS('backdrop-filter', 'blur(20px) saturate(0.45)');
    await expect(mutedCard).toHaveCSS('box-shadow', 'none');
    await expect(mutedCard).toHaveCSS('border-top-width', '0px');
    await expect(mutedCard).toHaveCSS('opacity', '1');
    await page.getByRole('button', { name: 'Archive an item' }).press('Enter');
    await expect(page.getByRole('article', { name: 'Field recordings' }).getByRole('status')).toHaveText('1 archived');
    const standard = page.getByRole('radio', { name: 'Standard delivery' });
    const express = page.getByRole('radio', { name: 'Express delivery' });
    await expect(standard).toBeChecked();
    await standard.press('ArrowRight');
    await expect(express).toBeChecked();
    await expect(standard).not.toBeChecked();
    await page.getByRole('link', { name: 'Typography guide Text sizes, weights and line spacing' }).click();
    await expect(page.locator('.type-specimen [lang="ko"]')).toBeVisible();
    await assertExampleFonts(page);
    const profile = page.getByRole('article', { name: 'Profile settings' });
    await expect(profile.getByRole('heading', { name: 'Profile settings' })).toHaveCSS('font-size', '24px');
    const sectionHeading = page.getByRole('heading', { name: 'Section heading', level: 2, exact: true });
    const subsectionHeading = page.getByRole('heading', { name: 'Subsection heading', level: 3, exact: true });
    for (const property of ['font-size', 'font-weight', 'line-height', 'letter-spacing']) {
      await expect(subsectionHeading).toHaveCSS(property, await sectionHeading.evaluate((el, name) => getComputedStyle(el).getPropertyValue(name), property));
    }
    await expect(page.getByRole('heading', { name: 'Compact heading', level: 3 })).toHaveCSS('font-size', '20px');
    await expect(page.getByText('Compact paragraph', { exact: true })).toHaveCSS('font-size', '14px');
    await expect(sectionHeading).toHaveCSS('margin-block-start', '0px');
    await expect(profile.getByRole('heading', { name: 'Profile settings' })).toHaveCSS('margin-block-start', '0px');
    await expect(sectionHeading).toHaveCSS('margin-block-end', '9px');
    await expect(page.getByRole('heading', { name: 'Profile settings' })).toHaveCSS('margin-block-end', '9px');
    await expect(page.getByText('Compact paragraph', { exact: true })).toHaveCSS('margin-block-end', '5.25px');
    await expect(page.getByText('Update your profile or read the setup guide.', { exact: true })).toHaveCSS('margin-block-end', '6px');
    const native = page.getByRole('button', { name: 'Native button', exact: true });
    const component = page.getByRole('button', { name: 'iu Button', exact: true });
    for (const property of ['padding-left', 'background-color', 'min-height']) {
      await expect(native).toHaveCSS(property, await component.evaluate((el, name) => getComputedStyle(el).getPropertyValue(name), property));
    }
    await expect(page.getByRole('button', { name: 'Unstyled button' })).not.toHaveCSS('display', 'inline-flex');
    await expect(page.getByRole('heading', { name: 'Outside the Prose scope' })).not.toHaveCSS('font-size', '24px');
    await page.goto(`${url}#/components/copy-button`);
    await page.getByLabel('Text to copy').fill('A new value');
    const iconCopy = page.getByRole('button', { name: 'Copy current text', exact: true });
    await iconCopy.click();
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), 'A new value');
    await expect(iconCopy).toHaveAttribute('aria-label', 'Copy current text');
    await page.goto(`${url}#/components/tooltip`);
    await expect(page.locator('main')).toBeFocused();
    const tooltipSave = page.getByRole('button', { name: 'Save', exact: true });
    await tooltipSave.focus();
    await expect(page.getByRole('tooltip', { name: 'Save your changes' })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('tooltip', { name: 'Save your changes' })).toBeHidden();
    await expect(tooltipSave).toBeFocused();
    await page.goto(`${url}#/components/code-block`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('CodeBlock');
    const copy = page.getByRole('button', { name: 'Copy command', exact: true });
    await expect(copy.locator('svg')).toHaveAttribute('aria-hidden', 'true');
    await expect(page.locator('main')).toBeFocused();
    await copy.press('Enter');
    await expect(copy).toHaveText('Copy');
    await expect(copy.locator('xpath=following-sibling::*[@role="status"][1]')).toHaveText('Copied');
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), 'pnpm install');
    await page.goto(`${url}#/components/input`);
    await expect(page.locator('main')).toBeFocused();
    const email = page.getByRole('textbox', { name: 'Email', exact: true });
    await email.fill('invalid');
    await email.press('Enter');
    assert.equal(await email.evaluate(el => el.validity.typeMismatch), true);
    await email.fill('name@example.com');
    await email.press('Enter');
    await expect(page.locator('.example').getByRole('status')).toHaveText('Submitted: name@example.com');
    await expect(page.getByRole('textbox', { name: 'Disabled', exact: true })).toBeDisabled();
    await expect(page.getByRole('textbox', { name: 'Read only', exact: true })).not.toBeEditable();
    const inline = await page.getByRole('textbox', { name: 'Recipient' }).evaluate(input => {
      const paragraph = input.parentElement;
      const reference = paragraph.cloneNode(true);
      reference.querySelector('input').replaceWith('a recipient');
      paragraph.after(reference);
      const heights = {
        input: input.getBoundingClientRect().height,
        lineHeight: parseFloat(getComputedStyle(paragraph).lineHeight),
        line: paragraph.getBoundingClientRect().height,
        reference: reference.getBoundingClientRect().height,
      };
      reference.remove();
      return heights;
    });
    assert.equal(inline.line, inline.reference);
    assert.equal(inline.input, inline.lineHeight);
    await page.goto(`${url}#/components/code-block`);
    const source = page.getByLabel('Button source code');
    const copyCode = source.locator('..').getByRole('button', { name: 'Copy code', exact: true });
    assert.ok(await copyCode.evaluate(button => {
      const block = button.parentElement;
      const bounds = block.getBoundingClientRect();
      const control = button.getBoundingClientRect();
      return parseFloat(getComputedStyle(block).borderRightWidth) > 0 &&
        control.right < bounds.right && control.top >= bounds.top && control.bottom <= bounds.bottom;
    }));
    await copyCode.click();
    await expect(copyCode.locator('xpath=following-sibling::*[@role="status"][1]')).toHaveText('Copied');
    assert.equal((await page.evaluate(() => navigator.clipboard.readText())).replace(/\r\n/g, '\n'), await source.textContent());
    const lightColor = await source.evaluate(el => getComputedStyle(el.parentElement).backgroundColor);
    await page.getByRole('button', { name: /Dark theme/ }).click();
    await expect.poll(() => source.evaluate(el => getComputedStyle(el.parentElement).backgroundColor)).not.toBe(lightColor);
    const menu = page.getByRole('button', { name: 'Documentation', exact: true });
    await expect(page.getByRole('navigation')).toBeHidden();
    await menu.click();
    await expect(menu).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('nav [aria-current="page"]')).toBeInViewport();
    await page.getByLabel('Search documentation').press('Escape');
    await expect(menu).toHaveAttribute('aria-expanded', 'false');
    await expect(menu).toBeFocused();
    await menu.press('Enter');
    await page.locator('nav [aria-current="page"]').click();
    await expect(menu).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('main')).toBeFocused();
    await menu.click();
    await page.locator('nav a[href="#/components/button"]').click();
    await expect(menu).toHaveAttribute('aria-expanded', 'false');
    await expect(page.getByRole('navigation')).toBeHidden();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Button');
    await page.goto(`${url}#/missing`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page not found');
    await page.goto(`${url}#button-group`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('ButtonGroup');
    assert.deepEqual(errors, []);
  } finally {
    await browser?.close();
    await new Promise(resolve => server.httpServer.close(resolve));
  }
});

test(
  'every component page loads at a narrow width and supports dark RTL',
  { timeout: 120000 },
  async () => {
    const server = await preview({ preview: { host: '127.0.0.1', port: 0 } });
    let browser;
    try {
      browser = await chromium.launch();
      const page = await browser.newPage({ viewport: { width: 375, height: 812 }, reducedMotion: 'reduce' });
      const errors = [];
      page.on('pageerror', (e) => {
        errors.push([page.url(), e.message]);
        console.log(page.url(), e.message);
      });
      const url = server.resolvedUrls.local[0];
      await page.goto(url + '#/components');
      const { readdirSync } = await import('node:fs');
      const names = readdirSync('src/pages/examples')
        .filter((f) => f.endsWith('.tsx'))
        .map((f) => f.slice(0, -4));
      const pages = await page
        .locator('.component-card')
        .evaluateAll((cards) =>
          Object.fromEntries(cards.map((card) => [card.querySelector('h2').textContent, card.href])),
        );
      for (const name of names) assert.ok(pages[name], name);
      for (const name of Object.keys(pages)) {
        await page.goto(pages[name]);
        await expect(page.locator('main h1'), name).toHaveText(name);
        const example = page.locator('.example');
        await expect(example, name).toBeAttached();
        const spilling = await page.locator('main button[aria-label]').evaluateAll((buttons) =>
          buttons.filter((button) =>
            button.clientHeight && button.innerText.trim() && button.scrollHeight > button.clientHeight + 2,
          ).map((button) => button.getAttribute('aria-label')),
        );
        assert.deepEqual(spilling, [], name + ' has a button label spilling outside its target');
        await page.locator('.preview').getByRole('button', { name: 'Dark theme', exact: true }).click();
        await page.locator('.preview').getByRole('button', { name: 'RTL', exact: true }).click();
        await expect(example).toHaveAttribute('dir', 'rtl');
        if (name === 'SpeedDial') {
          await example.getByRole('button', { name: 'Actions' }).click();
          await page.getByRole('menuitem', { name: 'Folder' }).click();
          await expect(example.locator('output')).toHaveText('New folder');
        }
        const source = page.locator('main pre.example-source');
        await expect(source).toHaveAccessibleName(name + ' example');
        await expect(source.locator('..').getByRole('button', { name: 'Copy code' })).toBeVisible();
        if (names.includes(name)) await expect(source).toContainText("from 'iu'");
        assert.ok(await source.evaluate(el => el.scrollWidth <= el.clientWidth), name + ' snippet overflows');
        const excess = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        if (excess > 0) errors.push([name, excess]);
      }
      assert.deepEqual(errors, []);
    } finally {
      await browser?.close();
      await new Promise((resolve) => server.httpServer.close(resolve));
    }
  },
);
