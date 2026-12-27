import jsQR from 'jsqr';
import { describe, expect, it } from 'vitest';
import {
  CREW_CARD_QR_URL,
  createQrMatrix,
  getCrewCardQrMatrix,
  type QrMatrix,
} from '@/utils/qrCode';

function renderMatrixToRgba(qr: QrMatrix, moduleSize = 8, quietZone = 4) {
  const totalModules = qr.size + quietZone * 2;
  const side = totalModules * moduleSize;
  const data = new Uint8ClampedArray(side * side * 4);
  data.fill(255);

  for (let mr = 0; mr < qr.size; mr += 1) {
    for (let mc = 0; mc < qr.size; mc += 1) {
      if (!qr.modules[mr]?.[mc]) {
        continue;
      }
      for (let py = 0; py < moduleSize; py += 1) {
        const y = (quietZone + mr) * moduleSize + py;
        for (let px = 0; px < moduleSize; px += 1) {
          const x = (quietZone + mc) * moduleSize + px;
          const idx = (y * side + x) * 4;
          data[idx] = 0;
          data[idx + 1] = 0;
          data[idx + 2] = 0;
          data[idx + 3] = 255;
        }
      }
    }
  }

  return { data, side };
}

describe('qrCode ISO/IEC 18004 Level H 編碼器', () => {
  it('船員證預設連結應產出 Version 4（33×33）並能被 jsQR 完整解碼', () => {
    expect(CREW_CARD_QR_URL).toBe('https://neo-map.vercel.app/');
    const qr = getCrewCardQrMatrix();
    expect(qr.version).toBe(4);
    expect(qr.size).toBe(33);

    const { data, side } = renderMatrixToRgba(qr);
    const decoded = jsQR(data, side, side);
    expect(decoded?.data).toBe('https://neo-map.vercel.app/');
  });

  it('protectedMask 應保護定位圖案、時序線、校正圖案、暗模組與格式資訊，且不遮擋人像中央', () => {
    const qr = getCrewCardQrMatrix();

    // 三個 8×8 角落（含白色分隔線）
    for (let r = 0; r < 8; r += 1) {
      for (let c = 0; c < 8; c += 1) {
        expect(qr.protectedMask[r]?.[c]).toBe(true);
        expect(qr.protectedMask[r]?.[qr.size - 1 - c]).toBe(true);
        expect(qr.protectedMask[qr.size - 1 - r]?.[c]).toBe(true);
      }
    }

    // 第 6 列與第 6 行時序線
    for (let i = 8; i < qr.size - 8; i += 1) {
      expect(qr.protectedMask[6]?.[i]).toBe(true);
      expect(qr.protectedMask[i]?.[6]).toBe(true);
    }

    // Version 4 唯一 5×5 校正圖案位於 (26, 26)
    for (let r = 24; r <= 28; r += 1) {
      for (let c = 24; c <= 28; c += 1) {
        expect(qr.protectedMask[r]?.[c]).toBe(true);
      }
    }

    // 固定暗模組 (size - 8, 8)
    expect(qr.protectedMask[qr.size - 8]?.[8]).toBe(true);
    expect(qr.modules[qr.size - 8]?.[8]).toBe(true);

    // 畫面正中央 (16, 16) 應非保護區，確保人臉可完整透出
    expect(qr.protectedMask[16]?.[16]).toBe(false);
  });

  it('應正確支援短網址與需要版本資訊的較長網址（Version 7+）', () => {
    const shortText = 'https://a.co';
    const shortQr = createQrMatrix(shortText);
    const shortImg = renderMatrixToRgba(shortQr);
    expect(jsQR(shortImg.data, shortImg.side, shortImg.side)?.data).toBe(shortText);

    const longText = 'https://neo-map.vercel.app/?crew=forever-young-ocean-voyage-2027-tw';
    const longQr = createQrMatrix(longText);
    expect(longQr.version).toBeGreaterThanOrEqual(7);
    const longImg = renderMatrixToRgba(longQr);
    expect(jsQR(longImg.data, longImg.side, longImg.side)?.data).toBe(longText);
  });

  it('超出 Version 10 Level H 容量上限時應拋出明確錯誤', () => {
    const oversized = 'A'.repeat(200);
    expect(() => createQrMatrix(oversized)).toThrow(/超出目前支援上限/);
  });
});
