/**
 * 登島地圖獨立 QR Code PNG 圖卡繪製與匯出工具
 * 產出 960 × 1120 px 文青海洋宣紙風格圖卡，連結 https://neo-map.vercel.app/ 並於下方顯示「掃描我，去登島」
 */
import { drawPaperTexture, drawWaveTripleMark } from '@/utils/cardIllustrations';
import { getCrewCardQrMatrix } from '@/utils/qrCode';

export const MAP_QR_WIDTH = 960;
export const MAP_QR_HEIGHT = 1120;
export const MAP_QR_MODULE_SIZE = 18;
export const MAP_QR_QUIET_ZONE_MODULES = 4;
export const MAP_QR_CAPTION = '掃描我，去登島';
export const MAP_QR_FILENAME = '登島地圖-QRCode.png';

/**
 * 將登島地圖 QR Code 圖卡繪製至指定 Canvas（960 × 1120 px）
 */
export function renderMapQrToCanvas(canvas: HTMLCanvasElement): void {
  if (canvas.width !== MAP_QR_WIDTH || canvas.height !== MAP_QR_HEIGHT) {
    canvas.width = MAP_QR_WIDTH;
    canvas.height = MAP_QR_HEIGHT;
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return;
  }

  const qr = getCrewCardQrMatrix();
  const quietOffset = MAP_QR_QUIET_ZONE_MODULES * MAP_QR_MODULE_SIZE;
  const panelSize = (qr.size + MAP_QR_QUIET_ZONE_MODULES * 2) * MAP_QR_MODULE_SIZE;
  const panelX = Math.floor((MAP_QR_WIDTH - panelSize) / 2);
  const panelY = 140;

  ctx.clearRect(0, 0, MAP_QR_WIDTH, MAP_QR_HEIGHT);

  // 1. 宣紙基底與柔和紙紋
  ctx.fillStyle = '#F6F2E9';
  ctx.fillRect(0, 0, MAP_QR_WIDTH, MAP_QR_HEIGHT);
  drawPaperTexture(ctx, MAP_QR_WIDTH, MAP_QR_HEIGHT);

  // 2. 深海墨藍與砂金雙層細框
  ctx.save();
  ctx.strokeStyle = '#1A3A52';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(28, 28, MAP_QR_WIDTH - 56, MAP_QR_HEIGHT - 56, 30);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(199, 162, 107, 0.72)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(42, 42, MAP_QR_WIDTH - 84, MAP_QR_HEIGHT - 84, 22);
  ctx.stroke();

  // 四角砂金鉚釘點綴
  for (const [rx, ry] of [
    [58, 58],
    [MAP_QR_WIDTH - 58, 58],
    [58, MAP_QR_HEIGHT - 58],
    [MAP_QR_WIDTH - 58, MAP_QR_HEIGHT - 58],
  ] as const) {
    ctx.fillStyle = '#C7A26B';
    ctx.beginPath();
    ctx.arc(rx, ry, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 3. 頂部品牌識別
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#3D6E8C';
  ctx.font = '700 22px "Space Mono", "Noto Serif TC", monospace';
  ctx.fillText('FOREVER YOUNG · 夢想啟航', MAP_QR_WIDTH / 2, 94);
  ctx.restore();

  // 4. 純白 QR Code 靜默區面板（738 × 738 px，含 4 模組 = 72 px 純白靜默區）
  ctx.save();
  ctx.fillStyle = 'rgba(18, 41, 58, 0.12)';
  ctx.beginPath();
  ctx.roundRect(panelX + 6, panelY + 8, panelSize, panelSize, 20);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#1A3A52';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(panelX, panelY, panelSize, panelSize, 20);
  ctx.fill();
  ctx.stroke();

  // 以整數座標繪製高對比深海墨藍 QR 模組（18 × 18 px，零糊邊）
  ctx.fillStyle = '#12293A';
  for (let mr = 0; mr < qr.size; mr += 1) {
    const row = qr.modules[mr];
    if (!row) {
      continue;
    }
    const py = panelY + quietOffset + mr * MAP_QR_MODULE_SIZE;
    for (let mc = 0; mc < qr.size; mc += 1) {
      if (row[mc]) {
        const px = panelX + quietOffset + mc * MAP_QR_MODULE_SIZE;
        ctx.fillRect(px, py, MAP_QR_MODULE_SIZE, MAP_QR_MODULE_SIZE);
      }
    }
  }
  ctx.restore();

  // 5. 下方提示文字「掃描我，去登島」與兩側海浪飾紋
  const captionY = 970;
  drawWaveTripleMark(ctx, 122, captionY - 14, 72, 28, '#D4886A');
  drawWaveTripleMark(ctx, MAP_QR_WIDTH - 194, captionY - 14, 72, 28, '#D4886A');

  ctx.save();
  ctx.fillStyle = '#1A3A52';
  ctx.font = '900 58px "Noto Serif TC", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(MAP_QR_CAPTION, MAP_QR_WIDTH / 2, captionY);
  ctx.restore();
}

/** 產生並匯出登島地圖 QR Code 高畫質 PNG Blob */
export async function exportMapQrBlob(): Promise<Blob> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    await document.fonts.ready;
  }
  const canvas = document.createElement('canvas');
  renderMapQrToCanvas(canvas);

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('無法產生登島地圖 QR Code 圖片，請稍後再試。'));
          return;
        }
        resolve(blob);
      },
      'image/png',
      1,
    );
  });
}
