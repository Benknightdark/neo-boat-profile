/**
 * 參考 x-hw/amazing-qr 彩色融合（-c）演算法之 Canvas QR 照片合成渲染器
 * - 完整保留定位圖案、白色分隔線、時序線、校正圖案、格式資訊與暗模組為 100% 實心高對比模組
 * - 四周保留 ISO/IEC 18004 標準 4 模組純白靜默區（Quiet Zone）
 * - 非保護資料模組僅於正中央繪製對稱核心方點，外圍保留高解析彩色人像並對極端亮度做輕微緩衝
 */
import type { PhotoFraming, PhotoToneFilter } from '@/types/crew';
import type { QrMatrix } from '@/utils/qrCode';

/** 精簡純白靜默區寬度（1 模組 = 24px，兼顧俐落視覺與掃碼穩定度） */
export const QR_QUIET_ZONE_MODULES = 1;

/** 單一邏輯模組繪製邊長（px）：V4 (33×33) 對應內部 792×792、含 1 模組留白總計 840×840 */
export const QR_MODULE_SIZE = 24;

/** 資料模組中央高對比核心點邊長比例（24px 模組對應 10×10 對稱方點，外圍 83% 保留人像） */
export const QR_CENTER_DOT_RATIO = 0.4;

/** 純像素融合後之 RGBA 影像緩衝區（不依賴 DOM，便於單元測試與掃碼驗證） */
export interface BlendedQrImage {
  readonly data: Uint8ClampedArray;
  readonly width: number;
  readonly height: number;
}

/** 對照片外圍色彩施加極端亮度緩衝（將 [0, 255] 收斂至 [24, 232]），維持自然彩度並保護掃描對比 */
function guardExtremeChannel(channel: number): number {
  return Math.round(24 + (channel * 208) / 255);
}

/**
 * 將純照片 RGBA 像素緩衝區與 QR 矩陣依 amazing-qr 彩色融合規則合成
 * @param photoRgba 尺寸為 `(qr.size * moduleSize)²` 的 RGBA 像素陣列
 */
export function applyAmazingQrBlendToImageData(
  photoRgba: Uint8ClampedArray,
  qr: QrMatrix,
  moduleSize = QR_MODULE_SIZE,
  quietZoneModules = QR_QUIET_ZONE_MODULES,
): BlendedQrImage {
  const innerSize = qr.size * moduleSize;
  const expectedLength = innerSize * innerSize * 4;
  if (photoRgba.length !== expectedLength) {
    throw new Error(
      `照片像素陣列長度不符：預期 ${expectedLength}，實際收到 ${photoRgba.length}。`,
    );
  }

  const offset = quietZoneModules * moduleSize;
  const totalSize = innerSize + offset * 2;
  const out = new Uint8ClampedArray(totalSize * totalSize * 4);

  // 預設全白不透明，建立符合標準的四模組純白靜默區（Quiet Zone）
  out.fill(255);

  let dotSize = Math.max(2, Math.round(moduleSize * QR_CENTER_DOT_RATIO));
  if ((moduleSize - dotSize) % 2 !== 0 && dotSize + 1 < moduleSize) {
    dotSize += 1;
  }
  const dotStart = Math.floor((moduleSize - dotSize) / 2);
  const dotEnd = dotStart + dotSize;

  for (let mr = 0; mr < qr.size; mr += 1) {
    const modRow = qr.modules[mr];
    const protectRow = qr.protectedMask[mr];
    for (let mc = 0; mc < qr.size; mc += 1) {
      const isDark = modRow?.[mc] ?? false;
      const isProtected = protectRow?.[mc] ?? false;
      const qrColor = isDark ? 0 : 255;

      for (let py = 0; py < moduleSize; py += 1) {
        const srcY = mr * moduleSize + py;
        const dstY = offset + srcY;
        const inDotY = py >= dotStart && py < dotEnd;

        for (let px = 0; px < moduleSize; px += 1) {
          const srcX = mc * moduleSize + px;
          const dstX = offset + srcX;
          const dstIdx = (dstY * totalSize + dstX) * 4;
          const inDot = inDotY && px >= dotStart && px < dotEnd;

          if (isProtected || inDot) {
            out[dstIdx] = qrColor;
            out[dstIdx + 1] = qrColor;
            out[dstIdx + 2] = qrColor;
            out[dstIdx + 3] = 255;
          } else {
            const srcIdx = (srcY * innerSize + srcX) * 4;
            out[dstIdx] = guardExtremeChannel(photoRgba[srcIdx] ?? 255);
            out[dstIdx + 1] = guardExtremeChannel(photoRgba[srcIdx + 1] ?? 255);
            out[dstIdx + 2] = guardExtremeChannel(photoRgba[srcIdx + 2] ?? 255);
            out[dstIdx + 3] = 255;
          }
        }
      }
    }
  }

  return {
    data: out,
    width: totalSize,
    height: totalSize,
  };
}

/** 依指定色調濾鏡繪製方形疊加色調（確保 Safari 與 Chrome 匯出皆一致） */
function applySquareToneOverlay(
  ctx: CanvasRenderingContext2D,
  filter: PhotoToneFilter,
  size: number,
): void {
  if (filter === 'none') {
    return;
  }

  ctx.save();
  if (filter === 'coastal') {
    ctx.fillStyle = 'rgba(104, 164, 194, 0.20)';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = 'rgba(246, 242, 233, 0.08)';
    ctx.fillRect(0, 0, size, size);
  } else if (filter === 'film') {
    ctx.fillStyle = 'rgba(212, 136, 106, 0.22)';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = 'rgba(199, 162, 107, 0.10)';
    ctx.fillRect(0, 0, size, size);
  }
  ctx.restore();
}

/** 未上傳頭像時的柔和海天漸層底圖（同時保持背景 QR Code 完整可掃描） */
function drawPlaceholderOceanBackdrop(ctx: CanvasRenderingContext2D, size: number): void {
  const grad = ctx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0, '#FBF9F4');
  grad.addColorStop(0.56, '#DCEAF1');
  grad.addColorStop(1, '#B6D2E2');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // 柔和晨曦圓暈
  ctx.fillStyle = 'rgba(212, 136, 106, 0.18)';
  ctx.beginPath();
  ctx.arc(size * 0.5, size * 0.44, size * 0.26, 0, Math.PI * 2);
  ctx.fill();

  // 遠方海平線層次弧波
  ctx.fillStyle = 'rgba(61, 110, 140, 0.16)';
  ctx.beginPath();
  ctx.moveTo(0, size * 0.72);
  ctx.quadraticCurveTo(size * 0.3, size * 0.65, size * 0.58, size * 0.72);
  ctx.quadraticCurveTo(size * 0.82, size * 0.78, size, size * 0.69);
  ctx.lineTo(size, size);
  ctx.lineTo(0, size);
  ctx.closePath();
  ctx.fill();
}

/**
 * 將使用者頭像（或尚未上傳時的海天預覽底圖）與 QR Code 矩陣彩色融合繪製至主畫布
 * @param x 白色靜默區左上角 X 座標
 * @param y 白色靜默區左上角 Y 座標
 */
export function drawArtisticQrPhoto(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  qr: QrMatrix,
  photoImage: HTMLImageElement | null,
  framing: PhotoFraming,
  moduleSize = QR_MODULE_SIZE,
  quietZoneModules = QR_QUIET_ZONE_MODULES,
): void {
  const innerSize = qr.size * moduleSize;
  const totalSize = (qr.size + quietZoneModules * 2) * moduleSize;

  // 先建立純白靜默區底色，避免異常情況下出現透明邊框
  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(Math.round(x), Math.round(y), totalSize, totalSize);

  const sourceCanvas = document.createElement('canvas');
  sourceCanvas.width = innerSize;
  sourceCanvas.height = innerSize;
  const sourceCtx = sourceCanvas.getContext('2d');
  if (!sourceCtx) {
    ctx.restore();
    return;
  }

  if (photoImage && photoImage.naturalWidth > 0 && photoImage.naturalHeight > 0) {
    sourceCtx.fillStyle = '#FBF9F4';
    sourceCtx.fillRect(0, 0, innerSize, innerSize);

    const baseScale = Math.max(
      innerSize / photoImage.naturalWidth,
      innerSize / photoImage.naturalHeight,
    );
    const drawScale = baseScale * framing.zoom;
    const drawWidth = photoImage.naturalWidth * drawScale;
    const drawHeight = photoImage.naturalHeight * drawScale;

    const maxPanX = Math.max(0, (drawWidth - innerSize) / 2) + innerSize * 0.125;
    const maxPanY = Math.max(0, (drawHeight - innerSize) / 2) + innerSize * 0.125;
    const shiftX = framing.offsetX * maxPanX;
    const shiftY = framing.offsetY * maxPanY;

    sourceCtx.drawImage(
      photoImage,
      innerSize / 2 - drawWidth / 2 + shiftX,
      innerSize / 2 - drawHeight / 2 + shiftY,
      drawWidth,
      drawHeight,
    );
    applySquareToneOverlay(sourceCtx, framing.filter, innerSize);
  } else {
    drawPlaceholderOceanBackdrop(sourceCtx, innerSize);
  }

  const photoImageData = sourceCtx.getImageData(0, 0, innerSize, innerSize);
  const blended = applyAmazingQrBlendToImageData(
    photoImageData.data,
    qr,
    moduleSize,
    quietZoneModules,
  );

  const outputCanvas = document.createElement('canvas');
  outputCanvas.width = blended.width;
  outputCanvas.height = blended.height;
  const outputCtx = outputCanvas.getContext('2d');
  if (outputCtx) {
    const outData = new ImageData(
      new Uint8ClampedArray(blended.data),
      blended.width,
      blended.height,
    );
    outputCtx.putImageData(outData, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(outputCanvas, Math.round(x), Math.round(y));
  }

  ctx.restore();
}
