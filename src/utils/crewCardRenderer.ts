import { getFleetById } from '@/constants/fleets';
import type { CrewCardData, PhotoToneFilter } from '@/types/crew';
import {
  drawCardSailingShip,
  drawFleetEmblem,
  drawHarborBollardAndLighthouse,
  drawPaperTexture,
  drawSailorCap,
  drawSeagulls,
  drawWaveTripleMark,
} from '@/utils/cardIllustrations';

export const CARD_WIDTH = 1080;
export const CARD_HEIGHT = 1920;

/** 放大約 2 倍之方形航海頭像相框（四邊等寬 12px 深海墨藍外框） */
export const PHOTO_FRAME_X = 108;
export const PHOTO_FRAME_Y = 270;
export const PHOTO_FRAME_WIDTH = 864;
export const PHOTO_FRAME_HEIGHT = 864;

/** 內部純淨使用者頭像繪製區（840 × 840 px，邊長為原 400px 圓窗的 2.1 倍） */
export const PHOTO_BOX_X = 120;
export const PHOTO_BOX_Y = 282;
export const PHOTO_BOX_SIZE = 840;

/** 繪製上下頂底標語橫條 */
function drawMarqueeBar(ctx: CanvasRenderingContext2D, y: number, height: number): void {
  ctx.save();
  ctx.fillStyle = '#1A3A52';
  ctx.fillRect(0, y, CARD_WIDTH, height);

  // 細金邊分隔線
  ctx.fillStyle = 'rgba(199, 162, 107, 0.45)';
  ctx.fillRect(0, y === 0 ? height - 3 : y, CARD_WIDTH, 3);

  ctx.fillStyle = '#F6F2E9';
  ctx.font = '700 24px "Space Mono", "Noto Sans TC", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const centerY = y + height / 2 + 1;
  ctx.fillText('FOREVER YOUNG', 190, centerY);
  ctx.fillText('→', 368, centerY);
  ctx.font = '700 26px "Noto Serif TC", serif';
  ctx.fillText('夢 想 啟 航', 540, centerY);
  ctx.font = '700 24px "Space Mono", monospace';
  ctx.fillText('→', 712, centerY);
  ctx.fillText('FOREVER YOUNG', 890, centerY);
  ctx.restore();
}

/** 繪製頂部手寫襯線感品牌主標題（收斂高度至 y ≈ 246px，與相框保留 24px 留白） */
function drawBrandHeader(ctx: CanvasRenderingContext2D): void {
  ctx.save();

  // 英文斜體副標 Forever Young
  ctx.fillStyle = '#3D6E8C';
  ctx.font = 'italic 700 46px "Playfair Display", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Forever Young', CARD_WIDTH / 2, 110);

  // 英文下方雙側細線與錨點小字
  ctx.strokeStyle = 'rgba(26, 58, 82, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(250, 144);
  ctx.lineTo(436, 144);
  ctx.moveTo(644, 144);
  ctx.lineTo(830, 144);
  ctx.stroke();

  ctx.fillStyle = '#506C80';
  ctx.font = '700 16px "Space Mono", monospace';
  ctx.fillText('OCEAN VOYAGE', CARD_WIDTH / 2, 144);

  // 中文大標「夢想啟航」搭配微幅立體襯影
  ctx.font = '900 84px "Noto Serif TC", serif';
  ctx.fillStyle = 'rgba(212, 136, 106, 0.28)';
  ctx.fillText('夢想啟航', CARD_WIDTH / 2 + 4, 208);
  ctx.fillStyle = '#1A3A52';
  ctx.fillText('夢想啟航', CARD_WIDTH / 2, 204);

  // 筆觸飛白點綴
  ctx.fillStyle = '#D4886A';
  ctx.beginPath();
  ctx.ellipse(330, 172, 15, 4.8, -0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(750, 174, 13.5, 4.5, 0.4, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/** 繪製左右側邊直排航海資訊與船員編號（保持於 x < 108 與 x > 972 淨空帶，避免遮擋相框） */
function drawSideMetadata(ctx: CanvasRenderingContext2D, serialNumber: string): void {
  ctx.save();

  // 左上三浪徽記
  drawWaveTripleMark(ctx, 20, 304, 64, 26, '#1A3A52');

  // 左側垂直品牌標記
  ctx.save();
  ctx.translate(54, 700);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = '#1A3A52';
  ctx.font = '700 18px "Space Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('FOREVER YOUNG · CREW PASS', 0, 0);
  ctx.restore();

  // 右側垂直船員編號 NO.XXXXXX
  ctx.save();
  ctx.translate(1026, 600);
  ctx.rotate(Math.PI / 2);
  ctx.fillStyle = '#1A3A52';
  ctx.font = '700 28px "Space Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(serialNumber, 0, 0);
  ctx.restore();

  // 右側下方直排航海標語（使用宣紙米白以確保深海藍背景上具備清晰對比）
  ctx.save();
  ctx.translate(1026, 920);
  ctx.rotate(Math.PI / 2);
  ctx.fillStyle = 'rgba(246, 242, 233, 0.90)';
  ctx.font = '700 17px "Space Mono", "Noto Sans TC", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SET SAIL · 夢想艦隊', 0, 0);
  ctx.restore();

  ctx.restore();
}

/** 依指定色調濾鏡繪製方形疊加色調（確保 Safari 與 Chrome 匯出皆一致） */
function applySquarePhotoToneOverlay(
  ctx: CanvasRenderingContext2D,
  filter: PhotoToneFilter,
  x: number,
  y: number,
  size: number,
): void {
  if (filter === 'none') {
    return;
  }

  ctx.save();
  if (filter === 'coastal') {
    ctx.fillStyle = 'rgba(104, 164, 194, 0.20)';
    ctx.fillRect(x, y, size, size);
    ctx.fillStyle = 'rgba(246, 242, 233, 0.08)';
    ctx.fillRect(x, y, size, size);
  } else if (filter === 'film') {
    ctx.fillStyle = 'rgba(212, 136, 106, 0.22)';
    ctx.fillRect(x, y, size, size);
    ctx.fillStyle = 'rgba(199, 162, 107, 0.10)';
    ctx.fillRect(x, y, size, size);
  }
  ctx.restore();
}

/** 繪製放大約 2 倍的純淨方形航海頭像相框（支援拖曳縮放、色調濾鏡與未上傳佔位插畫） */
function drawPhotoFrame(
  ctx: CanvasRenderingContext2D,
  data: CrewCardData,
  photoImage: HTMLImageElement | null,
): void {
  ctx.save();

  // 外框柔和陰影
  ctx.fillStyle = 'rgba(18, 41, 58, 0.20)';
  ctx.beginPath();
  ctx.roundRect(
    PHOTO_FRAME_X + 8,
    PHOTO_FRAME_Y + 12,
    PHOTO_FRAME_WIDTH,
    PHOTO_FRAME_HEIGHT,
    24,
  );
  ctx.fill();

  // 深海墨藍外框
  ctx.fillStyle = '#1A3A52';
  ctx.beginPath();
  ctx.roundRect(PHOTO_FRAME_X, PHOTO_FRAME_Y, PHOTO_FRAME_WIDTH, PHOTO_FRAME_HEIGHT, 24);
  ctx.fill();

  // 外框內緣細金米白飾線
  ctx.strokeStyle = 'rgba(246, 242, 233, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(
    PHOTO_FRAME_X + 4,
    PHOTO_FRAME_Y + 4,
    PHOTO_FRAME_WIDTH - 8,
    PHOTO_FRAME_HEIGHT - 8,
    18,
  );
  ctx.stroke();

  // 四角砂金鉚釘
  const rivetPositions = [
    [PHOTO_FRAME_X + 6, PHOTO_FRAME_Y + 6],
    [PHOTO_FRAME_X + PHOTO_FRAME_WIDTH - 6, PHOTO_FRAME_Y + 6],
    [PHOTO_FRAME_X + 6, PHOTO_FRAME_Y + PHOTO_FRAME_HEIGHT - 6],
    [PHOTO_FRAME_X + PHOTO_FRAME_WIDTH - 6, PHOTO_FRAME_Y + PHOTO_FRAME_HEIGHT - 6],
  ] as const;

  for (const [rx, ry] of rivetPositions) {
    ctx.fillStyle = '#C7A26B';
    ctx.strokeStyle = '#F6F2E9';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(rx, ry, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // 內部純淨照片繪製區（840 × 840 px）
  ctx.save();
  ctx.beginPath();
  ctx.rect(PHOTO_BOX_X, PHOTO_BOX_Y, PHOTO_BOX_SIZE, PHOTO_BOX_SIZE);
  ctx.clip();

  const skyGrad = ctx.createLinearGradient(
    PHOTO_BOX_X,
    PHOTO_BOX_Y,
    PHOTO_BOX_X,
    PHOTO_BOX_Y + PHOTO_BOX_SIZE,
  );
  skyGrad.addColorStop(0, '#FBF9F4');
  skyGrad.addColorStop(1, '#DCEAF1');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(PHOTO_BOX_X, PHOTO_BOX_Y, PHOTO_BOX_SIZE, PHOTO_BOX_SIZE);

  if (photoImage && photoImage.naturalWidth > 0 && photoImage.naturalHeight > 0) {
    const baseScale = Math.max(
      PHOTO_BOX_SIZE / photoImage.naturalWidth,
      PHOTO_BOX_SIZE / photoImage.naturalHeight,
    );
    const drawScale = baseScale * data.framing.zoom;
    const drawWidth = photoImage.naturalWidth * drawScale;
    const drawHeight = photoImage.naturalHeight * drawScale;

    const maxPanX = Math.max(0, (drawWidth - PHOTO_BOX_SIZE) / 2) + PHOTO_BOX_SIZE * 0.125;
    const maxPanY = Math.max(0, (drawHeight - PHOTO_BOX_SIZE) / 2) + PHOTO_BOX_SIZE * 0.125;
    const shiftX = data.framing.offsetX * maxPanX;
    const shiftY = data.framing.offsetY * maxPanY;
    const cx = PHOTO_BOX_X + PHOTO_BOX_SIZE / 2;
    const cy = PHOTO_BOX_Y + PHOTO_BOX_SIZE / 2;

    ctx.drawImage(
      photoImage,
      cx - drawWidth / 2 + shiftX,
      cy - drawHeight / 2 + shiftY,
      drawWidth,
      drawHeight,
    );

    applySquarePhotoToneOverlay(ctx, data.framing.filter, PHOTO_BOX_X, PHOTO_BOX_Y, PHOTO_BOX_SIZE);
  } else {
    // 尚未上傳照片時的文青海洋預覽插畫
    const cx = PHOTO_BOX_X + PHOTO_BOX_SIZE / 2;
    const cy = PHOTO_BOX_Y + PHOTO_BOX_SIZE / 2;

    ctx.fillStyle = 'rgba(61, 110, 140, 0.14)';
    ctx.beginPath();
    ctx.arc(cx, cy - 86, 108, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy + 224, 214, Math.PI, Math.PI * 2);
    ctx.fill();

    drawWaveTripleMark(ctx, cx - 96, cy + 148, 192, 54, '#3D6E8C');

    ctx.fillStyle = '#1A3A52';
    ctx.font = '700 44px "Noto Serif TC", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('拍 照 或 上 傳 頭 像', cx, cy - 6);
    ctx.fillStyle = '#506C80';
    ctx.font = '500 28px "Noto Sans TC", sans-serif';
    ctx.fillText('登錄你的專屬航海記憶', cx, cy + 52);
  }

  ctx.restore();

  // 相框內緣細線勾邊
  ctx.strokeStyle = 'rgba(18, 41, 58, 0.18)';
  ctx.lineWidth = 2;
  ctx.strokeRect(PHOTO_BOX_X, PHOTO_BOX_Y, PHOTO_BOX_SIZE, PHOTO_BOX_SIZE);

  ctx.restore();
}

/** 繪製中間登船成員卡片與直向日期條 */
function drawBoardingMemberCard(ctx: CanvasRenderingContext2D, data: CrewCardData): void {
  const cardX = 128;
  const cardY = 1180;
  const cardW = 842;
  const cardH = 496;
  const fleet = getFleetById(data.fleetId);

  ctx.save();

  // 卡片柔和陰影
  ctx.fillStyle = 'rgba(18, 41, 58, 0.14)';
  ctx.beginPath();
  ctx.roundRect(cardX + 10, cardY + 12, cardW, cardH, 34);
  ctx.fill();

  // 左側直向深海墨藍登船日期條（底部 y=1596，與左下燈塔頂端 y=1618 保持 22px 留白）
  const tagX = 64;
  const tagY = 1286;
  const tagW = 68;
  const tagH = 310;
  ctx.fillStyle = '#1A3A52';
  ctx.beginPath();
  ctx.roundRect(tagX, tagY, tagW, tagH, [24, 0, 0, 24]);
  ctx.fill();

  ctx.save();
  ctx.translate(tagX + tagW / 2, tagY + tagH / 2);
  ctx.rotate(Math.PI / 2);
  ctx.fillStyle = '#F6F2E9';
  ctx.font = '700 30px "Space Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(data.boardingDate, 0, 0);
  ctx.restore();

  // 登船卡本體（象牙米白＋深海墨藍邊框）
  ctx.fillStyle = '#FBF9F4';
  ctx.strokeStyle = '#1A3A52';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, cardH, 34);
  ctx.fill();
  ctx.stroke();

  // 卡片內標題：≋ 登船成員 ≋
  drawWaveTripleMark(ctx, 278, 1210, 82, 28, '#D4886A');
  drawWaveTripleMark(ctx, 738, 1210, 82, 28, '#D4886A');

  ctx.fillStyle = '#1A3A52';
  ctx.font = '900 44px "Noto Serif TC", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('登 船 成 員', cardX + cardW / 2, 1226);

  ctx.fillStyle = '#506C80';
  ctx.font = '700 18px "Space Mono", sans-serif';
  ctx.fillText('CREW MEMBER', cardX + cardW / 2, 1260);

  // 欄位一：真實姓名（必填）
  const row1X = 166;
  const row1Y = 1284;
  const rowW = 766;
  const row1H = 166;
  ctx.fillStyle = '#F6F2E9';
  ctx.strokeStyle = '#1A3A52';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.roundRect(row1X, row1Y, rowW, row1H, 22);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#1A3A52';
  ctx.font = '700 22px "Noto Sans TC", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('真實姓名', row1X + 28, row1Y + 18);
  ctx.fillStyle = '#506C80';
  ctx.font = '500 16px "Space Mono", sans-serif';
  ctx.fillText('REAL NAME', row1X + 128, row1Y + 22);

  const trimmedName = data.name.trim();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  if (trimmedName) {
    // 動態測量名稱寬度並自動縮放字體大小，防止超長名稱溢框
    let nameFontSize = 66;
    const maxNameWidth = 510;
    while (nameFontSize > 36) {
      ctx.font = `900 ${nameFontSize}px "Noto Serif TC", sans-serif`;
      if (ctx.measureText(trimmedName).width <= maxNameWidth) {
        break;
      }
      nameFontSize -= 4;
    }
    ctx.fillStyle = '#12293A';
    ctx.fillText(trimmedName, row1X + 32, row1Y + 104);
  } else {
    ctx.fillStyle = '#8A9AA6';
    ctx.font = '700 40px "Noto Sans TC", sans-serif';
    ctx.fillText('請輸入正確人名', row1X + 32, row1Y + 104);
  }

  // 右側「船員 / CREW」印記
  ctx.strokeStyle = 'rgba(26, 58, 82, 0.24)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(row1X + rowW - 178, row1Y + 34);
  ctx.lineTo(row1X + rowW - 178, row1Y + row1H - 26);
  ctx.stroke();

  ctx.fillStyle = '#1A3A52';
  ctx.font = '900 40px "Noto Serif TC", serif';
  ctx.textAlign = 'center';
  ctx.fillText('船員', row1X + rowW - 90, row1Y + 86);
  ctx.fillStyle = '#506C80';
  ctx.font = '700 18px "Space Mono", monospace';
  ctx.fillText('CREW', row1X + rowW - 90, row1Y + 128);

  // 欄位二：艦隊（南部／雲嘉／中部／萌獸／支援五大艦隊）
  const row2X = 166;
  const row2Y = 1468;
  const row2H = 180;
  ctx.fillStyle = '#F6F2E9';
  ctx.strokeStyle = '#1A3A52';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.roundRect(row2X, row2Y, rowW, row2H, 22);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#1A3A52';
  ctx.font = '700 22px "Noto Sans TC", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('艦隊', row2X + 28, row2Y + 18);
  ctx.fillStyle = '#506C80';
  ctx.font = '500 16px "Space Mono", sans-serif';
  ctx.fillText('FLEET', row2X + 86, row2Y + 22);

  // 艦隊主標題（南部／雲嘉／中部／萌獸／支援艦隊）
  ctx.fillStyle = '#12293A';
  ctx.font = '900 58px "Noto Serif TC", serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(fleet.fleetTitle, row2X + 32, row2Y + 92);

  // 艦隊英文副標與航線語
  ctx.fillStyle = fleet.accentColor;
  ctx.font = '700 20px "Space Mono", "Noto Sans TC", sans-serif';
  ctx.fillText(
    `${fleet.englishLabel} · ${fleet.tagline}`,
    row2X + 32,
    row2Y + 146,
  );

  // 艦隊專屬郵戳徽章（置於艦隊名稱右側、帆船主帆左側，避開重疊）
  drawFleetEmblem(
    ctx,
    fleet.emblemType,
    602,
    1538,
    36,
    fleet.accentColor,
  );

  ctx.restore();
}

/**
 * 將船員證完整繪製於指定 1080 × 1920 Canvas 上
 * 同時用於即時預覽與高畫質 PNG 匯出，達成 100% 所見即所得
 */
export function renderCrewCardToCanvas(
  canvas: HTMLCanvasElement,
  data: CrewCardData,
  photoImage: HTMLImageElement | null,
): void {
  if (canvas.width !== CARD_WIDTH || canvas.height !== CARD_HEIGHT) {
    canvas.width = CARD_WIDTH;
    canvas.height = CARD_HEIGHT;
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return;
  }

  ctx.clearRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

  // 1. 宣紙基底與霧海藍斜切構圖（結構呼應參考圖）
  ctx.fillStyle = '#F6F2E9';
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

  // 上半部淡霧海藍天空光暈
  const topSkyGrad = ctx.createLinearGradient(0, 68, CARD_WIDTH, 520);
  topSkyGrad.addColorStop(0, '#DCEAEF');
  topSkyGrad.addColorStop(1, '#EFE9DC');
  ctx.fillStyle = topSkyGrad;
  ctx.beginPath();
  ctx.moveTo(0, 68);
  ctx.lineTo(CARD_WIDTH, 68);
  ctx.lineTo(CARD_WIDTH, 326);
  ctx.lineTo(0, 448);
  ctx.closePath();
  ctx.fill();

  // 中段斜切大海漸層帶
  const seaZoneGrad = ctx.createLinearGradient(0, 560, CARD_WIDTH, 1860);
  seaZoneGrad.addColorStop(0, '#78A5BE');
  seaZoneGrad.addColorStop(0.45, '#3D6E8C');
  seaZoneGrad.addColorStop(1, '#264E68');
  ctx.fillStyle = seaZoneGrad;
  ctx.beginPath();
  ctx.moveTo(0, 650);
  ctx.lineTo(CARD_WIDTH, 526);
  ctx.lineTo(CARD_WIDTH, 1852);
  ctx.lineTo(0, 1852);
  ctx.closePath();
  ctx.fill();

  // 底部海面層次光帶
  ctx.fillStyle = 'rgba(246, 242, 233, 0.22)';
  ctx.beginPath();
  ctx.moveTo(0, 1692);
  ctx.quadraticCurveTo(320, 1662, 640, 1702);
  ctx.quadraticCurveTo(880, 1732, CARD_WIDTH, 1696);
  ctx.lineTo(CARD_WIDTH, 1736);
  ctx.lineTo(0, 1736);
  ctx.closePath();
  ctx.fill();

  // 2. 宣紙質感微紋理
  drawPaperTexture(ctx, CARD_WIDTH, CARD_HEIGHT);

  // 3. 頂部標題、兩側航海 Metadata 與海鷗
  drawBrandHeader(ctx);
  drawSideMetadata(ctx, data.serialNumber);
  drawSeagulls(ctx);

  // 4. 登船成員卡片（先繪製，讓大船與繫纜樁能自然覆蓋於邊緣形成景深）
  drawBoardingMemberCard(ctx, data);

  // 5. 放大約 2 倍之方形航海頭像相框與左上角水手帽
  drawPhotoFrame(ctx, data, photoImage);
  drawSailorCap(ctx, 114, 240, 0.43);

  // 6. 底部港灣繫纜樁、燈塔剪影與航行大帆船
  drawHarborBollardAndLighthouse(ctx);
  drawCardSailingShip(ctx);

  // 7. 頂部與底部深海墨藍橫條
  drawMarqueeBar(ctx, 0, 68);
  drawMarqueeBar(ctx, CARD_HEIGHT - 68, 68);
}

/** 將船員證 Canvas 輸出為高畫質 PNG Blob */
export function exportCrewCardBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('無法匯出船員證圖片，請稍後再試。'));
          return;
        }
        resolve(blob);
      },
      'image/png',
      1,
    );
  });
}
