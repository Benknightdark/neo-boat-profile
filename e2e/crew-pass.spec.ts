import { Buffer } from 'node:buffer';
import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test('可顯示姓名警示並防呆、放大顯示人像與五大艦隊並下載 PNG', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));

  await page.goto('./');
  await expect(page.getByTestId('input-crew-name')).toBeVisible();
  await expect(page.locator('.serial-date')).toHaveText('2027.03.14');

  // 顯眼警示說明與未填姓名下載防呆
  await expect(page.getByTestId('name-warning-alert')).toBeVisible();
  await expect(page.getByTestId('name-warning-alert')).toContainText('一定要輸入正確的人名');
  await expect(page.getByTestId('download-name-guard')).toBeVisible();
  await expect(page.getByTestId('btn-download-card')).toBeDisabled();

  const previewCanvas = page.locator('.crew-card-canvas');
  await expect(previewCanvas).toBeVisible();
  await expect(previewCanvas).toHaveAttribute('width', '1080');
  await expect(previewCanvas).toHaveAttribute('height', '1920');

  // 填寫姓名後解除下載防呆
  await page.getByTestId('input-crew-name').fill('E2E 測試船員');
  await expect(page.getByTestId('download-name-guard')).toBeHidden();
  await expect(page.getByTestId('btn-download-card')).toBeEnabled();

  // 驗證新增之萌獸艦隊與支援艦隊選項可見並可正確切換
  const mengshouOption = page.getByTestId('fleet-option-mengshou');
  const supportOption = page.getByTestId('fleet-option-support');
  await expect(mengshouOption).toContainText('10-16歲');
  await expect(mengshouOption).toContainText('萌獸艦隊');
  await expect(supportOption).toContainText('其他區');
  await expect(supportOption).toContainText('支援艦隊');

  await mengshouOption.click();
  await expect(mengshouOption).toHaveAttribute('aria-checked', 'true');
  await supportOption.click();
  await expect(supportOption).toHaveAttribute('aria-checked', 'true');

  await mengshouOption.click();
  await expect(mengshouOption).toHaveAttribute('aria-checked', 'true');

  // 產生 400×400 彩色模擬人像 PNG 並上傳
  const avatarDataUrl = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 400;
    canvas.height = 400;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('無法建立 PNG 測試圖片。');
    }

    const skyGrad = ctx.createLinearGradient(0, 0, 0, 400);
    skyGrad.addColorStop(0, '#4E8FB2');
    skyGrad.addColorStop(0.65, '#8DBED4');
    skyGrad.addColorStop(1, '#2E5D7A');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, 400, 400);

    ctx.fillStyle = '#241B19';
    ctx.beginPath();
    ctx.arc(200, 152, 86, Math.PI, Math.PI * 2);
    ctx.fillRect(114, 152, 172, 68);
    ctx.fill();

    ctx.fillStyle = '#D4886A';
    ctx.beginPath();
    ctx.ellipse(200, 368, 128, 96, 0, Math.PI, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#F2C6A0';
    ctx.beginPath();
    ctx.ellipse(200, 186, 68, 80, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#241B19';
    ctx.beginPath();
    ctx.arc(174, 178, 7, 0, Math.PI * 2);
    ctx.arc(226, 178, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#9E4B38';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(200, 204, 24, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();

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
  await expect(page.locator('.photo-drag-hotspot')).toBeVisible();

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByTestId('btn-download-card').click(),
  ]);

  expect(download.suggestedFilename()).toBe('萌獸艦隊-E2E 測試船員.png');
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
