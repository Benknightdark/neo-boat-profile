import jsQR from 'jsqr';
import { describe, expect, it } from 'vitest';
import {
  QR_MODULE_SIZE,
  QR_QUIET_ZONE_MODULES,
  applyAmazingQrBlendToImageData,
} from '@/utils/artisticQrRenderer';
import { CREW_CARD_QR_URL, getCrewCardQrMatrix } from '@/utils/qrCode';

const INNER_SIZE = getCrewCardQrMatrix().size * QR_MODULE_SIZE;

function createPortraitLikePhoto(size: number): Uint8ClampedArray {
  const data = new Uint8ClampedArray(size * size * 4);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const idx = (y * size + x) * 4;
      const nx = (x / size) * 2 - 1;
      const ny = (y / size) * 2 - 1;
      const distFace = Math.hypot(nx / 0.34, (ny + 0.05) / 0.42);
      const distHair = Math.hypot(nx / 0.4, (ny + 0.22) / 0.38);

      if (distFace <= 1) {
        // 暖色膚色人像中心
        data[idx] = 236;
        data[idx + 1] = 188;
        data[idx + 2] = 152;
      } else if (distHair <= 1 && ny < 0.05) {
        // 深色髮絲
        data[idx] = 38;
        data[idx + 1] = 30;
        data[idx + 2] = 28;
      } else if (ny > 0.36 && Math.abs(nx) < 0.56) {
        // 陶橘色衣領
        data[idx] = 206;
        data[idx + 1] = 122;
        data[idx + 2] = 88;
      } else {
        // 海岸藍漸層背景
        data[idx] = Math.round(72 + (y / size) * 80);
        data[idx + 1] = Math.round(138 + (x / size) * 45);
        data[idx + 2] = Math.round(176 + (y / size) * 35);
      }
      data[idx + 3] = 255;
    }
  }
  return data;
}

function createSolidPhoto(size: number, r: number, g: number, b: number): Uint8ClampedArray {
  const data = new Uint8ClampedArray(size * size * 4);
  for (let i = 0; i < size * size; i += 1) {
    const idx = i * 4;
    data[idx] = r;
    data[idx + 1] = g;
    data[idx + 2] = b;
    data[idx + 3] = 255;
  }
  return data;
}

function createCheckerboardPhoto(size: number, cellSize = 6): Uint8ClampedArray {
  const data = new Uint8ClampedArray(size * size * 4);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const idx = (y * size + x) * 4;
      const white = (Math.floor(x / cellSize) + Math.floor(y / cellSize)) % 2 === 0;
      const v = white ? 255 : 0;
      data[idx] = v;
      data[idx + 1] = v;
      data[idx + 2] = v;
      data[idx + 3] = 255;
    }
  }
  return data;
}

function downscaleBoxAverage(
  src: Uint8ClampedArray,
  width: number,
  height: number,
  factor: number,
) {
  const outW = Math.floor(width / factor);
  const outH = Math.floor(height / factor);
  const out = new Uint8ClampedArray(outW * outH * 4);
  const area = factor * factor;

  for (let y = 0; y < outH; y += 1) {
    for (let x = 0; x < outW; x += 1) {
      let r = 0;
      let g = 0;
      let b = 0;
      for (let dy = 0; dy < factor; dy += 1) {
        for (let dx = 0; dx < factor; dx += 1) {
          const idx = ((y * factor + dy) * width + (x * factor + dx)) * 4;
          r += src[idx] ?? 0;
          g += src[idx + 1] ?? 0;
          b += src[idx + 2] ?? 0;
        }
      }
      const dst = (y * outW + x) * 4;
      out[dst] = Math.round(r / area);
      out[dst + 1] = Math.round(g / area);
      out[dst + 2] = Math.round(b / area);
      out[dst + 3] = 255;
    }
  }

  return { data: out, width: outW, height: outH };
}

describe('artisticQrRenderer amazing-qr 彩色融合演算法', () => {
  it('彩色模擬人像背景融合後應可被 jsQR 正確解碼且保留彩色像素', () => {
    const qr = getCrewCardQrMatrix();
    const portrait = createPortraitLikePhoto(INNER_SIZE);
    const blended = applyAmazingQrBlendToImageData(portrait, qr);

    expect(blended.width).toBe(840);
    expect(blended.height).toBe(840);

    const decoded = jsQR(blended.data, blended.width, blended.height);
    expect(decoded?.data).toBe(CREW_CARD_QR_URL);

    // 檢查非保護資料模組外圍（例如中央模組 (16, 16) 左上角像素）確實保留彩色
    const offset = QR_QUIET_ZONE_MODULES * QR_MODULE_SIZE;
    const sampleX = offset + 16 * QR_MODULE_SIZE + 1;
    const sampleY = offset + 16 * QR_MODULE_SIZE + 1;
    const idx = (sampleY * blended.width + sampleX) * 4;
    const r = blended.data[idx] ?? 0;
    const g = blended.data[idx + 1] ?? 0;
    const b = blended.data[idx + 2] ?? 0;
    expect(r !== g || g !== b).toBe(true);
  });

  it('在全黑、全白與高頻黑白格紋極端背景上皆應可正確解碼', () => {
    const qr = getCrewCardQrMatrix();

    for (const background of [
      createSolidPhoto(INNER_SIZE, 0, 0, 0),
      createSolidPhoto(INNER_SIZE, 255, 255, 255),
      createCheckerboardPhoto(INNER_SIZE, 6),
    ]) {
      const blended = applyAmazingQrBlendToImageData(background, qr);
      const decoded = jsQR(blended.data, blended.width, blended.height);
      expect(decoded?.data).toBe(CREW_CARD_QR_URL);
    }
  });

  it('加上 12px 深海墨藍外框包圍 1 模組精簡白邊後，於 100% 與 50% 皆應正確解碼', () => {
    const qr = getCrewCardQrMatrix();
    const portrait = createPortraitLikePhoto(INNER_SIZE);
    const blended = applyAmazingQrBlendToImageData(portrait, qr);

    const frameBorder = 12;
    const outerPad = 32;
    const framedSize = blended.width + (frameBorder + outerPad) * 2;
    const framed = new Uint8ClampedArray(framedSize * framedSize * 4);
    for (let y = 0; y < framedSize; y += 1) {
      for (let x = 0; x < framedSize; x += 1) {
        const dstIdx = (y * framedSize + x) * 4;
        const inFrame =
          x >= outerPad &&
          x < framedSize - outerPad &&
          y >= outerPad &&
          y < framedSize - outerPad;
        const inQr =
          x >= outerPad + frameBorder &&
          x < framedSize - outerPad - frameBorder &&
          y >= outerPad + frameBorder &&
          y < framedSize - outerPad - frameBorder;

        if (inQr) {
          const sx = x - outerPad - frameBorder;
          const sy = y - outerPad - frameBorder;
          const srcIdx = (sy * blended.width + sx) * 4;
          framed[dstIdx] = blended.data[srcIdx] ?? 255;
          framed[dstIdx + 1] = blended.data[srcIdx + 1] ?? 255;
          framed[dstIdx + 2] = blended.data[srcIdx + 2] ?? 255;
          framed[dstIdx + 3] = 255;
        } else if (inFrame) {
          framed[dstIdx] = 0x1a;
          framed[dstIdx + 1] = 0x3a;
          framed[dstIdx + 2] = 0x52;
          framed[dstIdx + 3] = 255;
        } else {
          framed[dstIdx] = 0x78;
          framed[dstIdx + 1] = 0xa5;
          framed[dstIdx + 2] = 0xbe;
          framed[dstIdx + 3] = 255;
        }
      }
    }

    expect(jsQR(framed, framedSize, framedSize)?.data).toBe(CREW_CARD_QR_URL);
    const half = downscaleBoxAverage(framed, framedSize, framedSize, 2);
    expect(jsQR(half.data, half.width, half.height)?.data).toBe(CREW_CARD_QR_URL);
  });

  it('50% 縮小取樣（420×420）模擬手機遠距掃描與壓縮後仍應可正確解碼', () => {
    const qr = getCrewCardQrMatrix();
    const portrait = createPortraitLikePhoto(INNER_SIZE);
    const blended = applyAmazingQrBlendToImageData(portrait, qr);
    const half = downscaleBoxAverage(blended.data, blended.width, blended.height, 2);

    expect(half.width).toBe(420);
    expect(half.height).toBe(420);
    const decoded = jsQR(half.data, half.width, half.height);
    expect(decoded?.data).toBe(CREW_CARD_QR_URL);
  });
});
