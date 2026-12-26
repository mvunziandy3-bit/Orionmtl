'use strict';
const { test, expect } = require('@playwright/test');

test('renders hostile imported history as text without executing HTML', async ({ page }) => {
  const title = '<img src=x onerror="window.__orionXss = true">';
  const chapter = '<svg onload="window.__orionXss = true">';

  await page.route('https://cdn.jsdelivr.net/**', route => route.abort());
  await page.addInitScript(({ title, chapter }) => {
    window.__orionXss = false;
    // Init scripts run before inline-00.js installs the orionLab:: storage prefix.
    localStorage.setItem('orionLab::orionHistory', JSON.stringify([
      { title, chapter, time: Date.now() }
    ]));
  }, { title, chapter });

  await page.goto('/');
  const storedHistory = await page.evaluate(() =>
    JSON.parse(localStorage.getItem('orionHistory') || '[]')
  );
  expect(storedHistory).toHaveLength(1);
  expect(storedHistory[0]).toMatchObject({ title, chapter });

  const row = page.locator('#historyList .history-row');
  const titleNode = row.locator('.history-main b');
  const chapterNode = row.locator('.history-main small em');

  await expect(row).toHaveCount(1);
  await expect(titleNode).toHaveJSProperty('textContent', title);
  await expect(titleNode).toHaveAttribute('aria-label', 'Select ' + title);
  await expect(chapterNode).toHaveJSProperty('textContent', chapter);
  await expect(row.locator('img, svg')).toHaveCount(0);
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => window.__orionXss)).toBe(false);
});
