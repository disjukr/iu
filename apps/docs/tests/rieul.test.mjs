import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chromium, expect, firefox, webkit } from '@playwright/test';
import { preview } from 'vite';
import { screens } from '../src/rieul/screens.ts';

test('Rieul examples use only the local workspace', { timeout: 120000 }, async (t) => {
  const server = await preview({ preview: { host: '127.0.0.1', port: 0 } });
  const engine = { chromium, firefox, webkit }[process.env.IU_BROWSER ?? 'chromium'];
  let browser;
  try {
    browser = await engine.launch();
    const url = server.resolvedUrls.local[0];
    const page = await browser.newPage({ viewport: { width: 1280, height: 820 }, reducedMotion: 'reduce' });
    const errors = [];
    page.setDefaultTimeout(4500);
    page.on('pageerror', (e) => errors.push([page.url(), e.message]));
    page.on('request', (request) => {
      if (/^https?:/.test(request.url()) && !request.url().startsWith(url)) errors.push(['remote request', request.url()]);
    });
    const role = (role, name) => page.getByRole(role, { name, exact: true });
    const button = (name) => role('button', name);
    const tab = (name) => role('tab', name);
    const menu = (name) => role('menuitem', name);
    const field = (name) => role('textbox', name);
    const status = (text) => page.getByText(text, { exact: true });
    const dock = page.getByRole('group', { name: 'Workspace', exact: true });
    const screen = async (id) => {
      await page.goto(url + 'rieul.html#/' + id);
      await expect(page).toHaveTitle(screens.find(([key]) => key === id)[1] + ' · Rieul · iu');
      await expect(page.locator('.r-shell')).toBeVisible();
    };
    const clickRow = (title) => page.locator('.r-row').filter({ hasText: title }).first().click();
    await t.test('the guide and keyboard picker reach every named screen', async () => {
      await page.goto(url + '#/rieul');
      await expect(page.locator('#rieul-example .component-card')).toHaveCount(screens.length);
      const hrefs = await page.locator('#rieul-example .component-card').evaluateAll((links) => links.map((a) => a.hash));
      assert.deepEqual(hrefs.sort(), screens.map(([id]) => '#/' + id).sort());
      await page.locator('#screen-search').fill('Print workspace');
      await expect(page.locator('#rieul-example .component-card')).toHaveCount(1);
      await page.locator('#rieul-example .component-card').click();
      await expect(dock.getByRole('tablist')).toHaveCount(3);
      await page.keyboard.press('Control+k');
      const picker = role('dialog', 'Examples');
      await expect(picker).toBeVisible();
      await picker.getByRole('searchbox').fill('Machine settings');
      await picker.getByRole('searchbox').press('Enter');
      await expect(role('dialog', 'Machine settings')).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(page.getByRole('dialog')).toHaveCount(0);
    });

    await t.test('register, pair, rename and remove a machine', async () => {
      await screen('empty');
      await button('Add machine').first().click();
      await field('Name').fill('Workshop');
      await field('URL').fill('https://workshop.example.invalid:9012');
      await button('Continue').click();
      await button('View daemon').click();
      await button('74').click();
      await expect(page.getByRole('alert')).toHaveText(/do not match/);
      await button('52').click();
      await field('Digit 1 of 6').fill('406219');
      await role('dialog', 'Pair machine').getByRole('button', { name: 'Pair', exact: true }).click();
      await expect(page.getByRole('dialog')).toHaveCount(0);
      await button('Workshop actions').click();
      await menu('Machine settings').click();
      await field('Name').fill('Workstation');
      await button('Save').click();
      await expect(button('Workstation')).toBeVisible();
      await button('Workstation actions').click();
      await menu('Remove machine').click();
      await button('Remove machine').click();
      await expect(status('No machines')).toBeVisible();
      await screen('expired');
      await button('Restart pairing').click();
      await expect(status('83')).toBeVisible();
      await button('Skip').click();
      await button('Pair').click();
      await expect(role('dialog', 'Pair machine')).toBeVisible();
      await screen('offline');
      await button('Reconnect').click();
      await expect(status('Daemon information')).toBeVisible();
    });

    await t.test('filter, rename, inspect and edit files without losing drafts on tab changes', async () => {
      await screen('files');
      await expect(button('Crossing.svg')).toHaveAttribute('aria-pressed', 'true');
      await button('Name').click();
      await expect(page.getByRole('columnheader', { name: 'Name' })).toHaveAttribute('aria-sort', 'ascending');
      await button('Find files').click();
      await page.getByRole('searchbox').fill('Courtyard');
      await expect(page.locator('.r-dir-table tbody tr')).toHaveCount(1);
      await button('Courtyard.svg').click();
      await button('Rename').click();
      await field('File name').fill('Crossing.svg');
      await expect(page.locator('dialog[open] button').filter({ hasText: 'Rename' })).toBeDisabled();
      await field('File name').fill('Square.svg');
      await field('File name').press('Enter');
      await button('Find files').click();
      await button('Square.svg').press('Enter');
      await button('Zoom in').click();
      await expect(status('125%')).toBeVisible();
      await button('Go back').click();
      await button('Exhibition.md').press('Enter');
      await expect(status('Coast to coast')).toBeVisible();
      await button('Edit').click();
      await field('File contents').fill('# Updated print list');
      await expect(tab('Exhibition.md · Unsaved')).toBeVisible();
      await tab('Daemon').click();
      await tab('Exhibition.md · Unsaved').click();
      await expect(field('File contents')).toHaveValue('# Updated print list');
      await button('Parent folder').click();
      await expect(role('alertdialog', 'Discard changes?')).toBeVisible();
      await button('Cancel').click();
      await button('Save').click();
      await button('Go back').click();
      await button('Exhibition.md').press('Enter');
      await expect(status('Updated print list')).toBeVisible();
      await screen('pdf');
      await button('Next page').click();
      await expect(status('Paper & ink')).toBeVisible();
      await screen('large');
      await button('Open sample').click();
      await expect(role('region', 'Hexadecimal data')).toBeVisible();
    });

    await t.test('session history, detach and end use different transitions', async () => {
      await screen('terminal');
      const input = field('Terminal input');
      await input.fill('whoami');
      await input.press('Enter');
      await expect(role('log', 'Terminal output')).toContainText('jongchan');
      await input.press('ArrowUp');
      await expect(input).toHaveValue('whoami');
      await tab('zsh').press('Delete');
      await button('Detach').click();
      await expect(tab('zsh')).toHaveCount(0);
      await button('Studio Mac shells').click();
      await menu('Resume zsh · s1').click();
      await expect(role('log', 'Terminal output')).toContainText('❯ whoami');
      await tab('zsh').press('Delete');
      await button('End session').click();
      await button('Studio Mac shells').click();
      await expect(menu('Resume zsh · s1')).toHaveCount(0);
      await expect(menu('Resume zsh · s2')).toBeVisible();
    });

    await t.test('edits and live sessions stay mounted when panes merge', async () => {
      await screen('studio');
      const area = field('File contents');
      await area.fill('Revised proofs');
      await button('Pane 2 actions').click();
      await menu('Move tab to pane 1 · Crossing.svg').click();
      await expect(dock.getByRole('tablist')).toHaveCount(2);
      await expect(area).toHaveValue('Revised proofs');
      await tab('Production.txt · Unsaved').press('Delete');
      await button('Discard changes').click();
      await expect(tab('Crossing.svg')).toHaveAttribute('aria-selected', 'true');
      await expect(field('Terminal input')).toBeVisible();
      await button('Split right').first().click();
      await expect(dock.getByRole('tablist')).toHaveCount(3);
    });

    // More workflows below.
    assert.deepEqual(errors, []);
  } finally {
    await browser?.close();
    await server.close();
  }
});
