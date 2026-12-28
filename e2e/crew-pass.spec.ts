import { Buffer } from 'node:buffer';
import { readFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';
import jsQR from 'jsqr';

const EXPECTED_QR_URL = 'https://neo-map.vercel.app/';

async function extractRgbaFromPngBase64(page: Page, pngBase64: string, scale = 1) {
  return page.evaluate(
    async ({ base64, scaleFactor }) => {
      const binary = atob(base64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i += 1) {
        bytes[i] = binary.charCodeAt(i);
      }
      const bitmap = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
      const width = Math.round(bitmap.width * scaleFactor);
      const height = Math.round(bitmap.height * scaleFactor);
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        throw new Error('無法建立解碼用 Canvas。');
      }
      ctx.drawImage(bitmap, 0, 0, width, height);
      bitmap.close();
      const imageData = ctx.getImageData(0, 0, width, height);
      const chunkSize = 0x8000;
      const parts: string[] = [];
      for (let i = 0; i < imageData.data.length; i += chunkSize) {
        parts.push(String.fromCharCode(...imageData.data.subarray(i, i + chunkSize)));
      }
      return {
        width,
        height,
        rgbaBase64: btoa(parts.join('')),
      };
    },
    { base64: pngBase64, scaleFactor: scale },
  );
}

function decodeQrFromRgba(result: { width: number; height: number; rgbaBase64: string }) {
  const buf = Buffer.from(result.rgbaBase64, 'base64');
  const clamped = new Uint8ClampedArray(buf.buffer, buf.byteOffset, buf.byteLength);
  return jsQR(clamped, result.width, result.height)?.data;
}

test('可從主視覺下載獨立登島地圖 QR Code 並建立不含 QR 的純淨船員證', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));

  await page.goto('./');

  // 1. 主視覺「下載登島地圖QR Code」按鈕下載驗證與 jsQR 解碼
  const downloadMapQrBtn = page.getByTestId('btn-download-map-qr');
  await expect(downloadMapQrBtn).toBeVisible();
  await expect(downloadMapQrBtn).toHaveText('下載登島地圖QR Code');

  const [mapQrDownload] = await Promise.all([
    page.waitForEvent('download'),
    downloadMapQrBtn.click(),
  ]);
  expect(mapQrDownload.suggestedFilename()).toBe('登島地圖-QRCode.png');
  const mapQrPath = await mapQrDownload.path();
  if (!mapQrPath) {
    throw new Error('沒有取得下載的登島地圖 QR Code 檔案。');
  }
  const mapQrPng = await readFile(mapQrPath);
  expect(mapQrPng.subarray(0, 8)).toEqual(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));

  const mapQrBase64 = mapQrPng.toString('base64');
  const mapQrFull = await extractRgbaFromPngBase64(page, mapQrBase64, 1);
  expect(mapQrFull.width).toBe(960);
  expect(mapQrFull.height).toBe(1120);
  expect(decodeQrFromRgba(mapQrFull)).toBe(EXPECTED_QR_URL);

  const mapQrHalf = await extractRgbaFromPngBase64(page, mapQrBase64, 0.5);
  expect(mapQrHalf.width).toBe(480);
  expect(mapQrHalf.height).toBe(560);
  expect(decodeQrFromRgba(mapQrHalf)).toBe(EXPECTED_QR_URL);

  // 2. 船員證表單警示防呆、五大艦隊與純淨照片預覽
  await expect(page.getByTestId('input-crew-name')).toBeVisible();
  await expect(page.locator('.serial-date')).toHaveText('2027.03.14');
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

  // 驗證萌獸艦隊與支援艦隊選項可見並可正確切換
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

  // 確認船員證本身已不再內含 QR Code
  const cardFull = await extractRgbaFromPngBase64(page, downloadedPng.toString('base64'), 1);
  expect(decodeQrFromRgba(cardFull)).toBeUndefined();

  expect(pageErrors).toEqual([]);
});
