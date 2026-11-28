import { Buffer } from 'node:buffer';
import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test('可以建立船員證並下載 PNG', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));

  await page.goto('./');
  await expect(page.getByTestId('input-crew-name')).toBeVisible();
  await expect(page.locator('.serial-date')).toHaveText('2027.03.14');

  await page.getByTestId('input-crew-name').fill('E2E 測試船員');
  await page.getByTestId('fleet-option-central').click();
  await expect(page.getByTestId('fleet-option-central')).toHaveAttribute(
    'aria-checked',
    'true',
  );

  const avatarDataUrl = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 2;
    canvas.height = 2;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('無法建立 PNG 測試圖片。');
    }
    context.fillStyle = '#3d6e8c';
    context.fillRect(0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/png');
  });
  const avatarBase64 = avatarDataUrl.split(',')[1];
  if (!avatarBase64) {
    throw new Error('無法產生 PNG 測試圖片資料。');
  }

  await page.locator('.form-panel input[type="file"]').setInputFiles({
    name: 'crew-avatar.png',
    mimeType: 'image/png',
    buffer: Buffer.from(avatarBase64, 'base64'),
  });

  await expect(page.locator('.uploaded-summary')).toBeVisible();
  await expect(page.locator('.crew-card-canvas')).toBeVisible();
  await expect(page.locator('.crew-card-canvas')).toHaveAttribute('width', '1080');
  await expect(page.locator('.crew-card-canvas')).toHaveAttribute('height', '1920');

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByTestId('btn-download-card').click(),
  ]);

  expect(download.suggestedFilename()).toBe('中部艦隊-E2E 測試船員.png');
  const downloadedPath = await download.path();
  if (!downloadedPath) {
    throw new Error('沒有取得下載的船員證檔案。');
  }
  const downloadedPng = await readFile(downloadedPath);
  expect(downloadedPng.subarray(0, 8)).toEqual(
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  );
  expect(downloadedPng.byteLength).toBeGreaterThan(8);
  expect(pageErrors).toEqual([]);
});
