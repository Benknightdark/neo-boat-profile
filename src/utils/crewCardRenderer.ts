import { getFleetById } from '@/constants/fleets';
import type { CrewCardData, PhotoToneFilter } from '@/types/crew';
import { DEFAULT_CREW_NAME } from '@/utils/downloadFilename';
import {
  drawCardSailingShip,
  drawFleetEmblem,
  drawHarborBollardAndLighthouse,
  drawNauticalRope,
  drawPaperTexture,
  drawSailorCap,
  drawSeagulls,
  drawWaveTripleMark,
} from '@/utils/cardIllustrations';

export const CARD_WIDTH = 1080;
export const CARD_HEIGHT = 1920;

export const PORTHOLE_CENTER_X = 540;
export const PORTHOLE_CENTER_Y = 678;
export const PORTHOLE_OUTER_RADIUS = 236;
export const PORTHOLE_INNER_RADIUS = 200;

/** 依指定色調濾鏡繪製相容全瀏覽器的疊加色調（確保 Safari 與 Chrome 匯出皆一致） */
function applyPhotoToneOverlay(
  ctx: CanvasRenderingContext2D,
  filter: PhotoToneFilter,
  cx: number,
  cy: number,
  radius: number,
): void {
  if (filter === 'none') {
    return;
  }

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.clip();

  if (filter === 'coastal') {
    ctx.fillStyle = 'rgba(104, 164, 194, 0.20)';
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
    ctx.fillStyle = 'rgba(246, 242, 233, 0.08)';
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
  } else if (filter === 'film') {
    ctx.fillStyle = 'rgba(212, 136, 106, 0.22)';
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
    ctx.fillStyle = 'rgba(199, 162, 107, 0.10)';
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
  }

  ctx.restore();
}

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

/** 繪製頂部手寫襯線感品牌主標題 */
function drawBrandHeader(ctx: CanvasRenderingContext2D): void {
  ctx.save();

  // 英文斜體副標 Forever Young
  ctx.fillStyle = '#3D6E8C';
  ctx.font = 'italic 700 54px "Playfair Display", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Forever Young', CARD_WIDTH / 2, 122);

  // 英文下方雙側細線與錨點小字
  ctx.strokeStyle = 'rgba(26, 58, 82, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(228, 160);
  ctx.lineTo(426, 160);
  ctx.moveTo(654, 160);
  ctx.lineTo(852, 160);
  ctx.stroke();

  ctx.fillStyle = '#506C80';
  ctx.font = '700 18px "Space Mono", monospace';
  ctx.fillText('OCEAN VOYAGE', CARD_WIDTH / 2, 160);

  // 中文大標「夢想啟航」搭配微幅立體襯影（底部收斂於 y ≈ 286px，與水手帽保有清晰留白）
  ctx.font = '900 98px "Noto Serif TC", serif';
  ctx.fillStyle = 'rgba(212, 136, 106, 0.28)';
  ctx.fillText('夢想啟航', CARD_WIDTH / 2 + 5, 237);
  ctx.fillStyle = '#1A3A52';
  ctx.fillText('夢想啟航', CARD_WIDTH / 2, 232);

  // 筆觸飛白點綴（呼應參考圖標題周圍墨跡點綴）
  ctx.fillStyle = '#D4886A';
  ctx.beginPath();
  ctx.ellipse(314, 188, 17, 5.5, -0.45, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(768, 190, 15, 5, 0.4, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/** 繪製左右兩側航海資訊與直書船員編號 */
function drawSideMetadata(ctx: CanvasRenderingContext2D, serialNumber: string): void {
  ctx.save();

  // 左側三浪徽記與小字
  drawWaveTripleMark(ctx, 88, 366, 94, 40, '#1A3A52');
  ctx.fillStyle = '#1A3A52';
  ctx.font = '700 20px "Space Mono", "Noto Sans TC", monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('FOREVER', 88, 424);
  ctx.fillText('YOUNG', 88, 450);
  ctx.fillStyle = '#3D6E8C';
  ctx.fillText('CREW PASS', 88, 476);

  // 右側航海郵戳框
  ctx.fillStyle = '#1A3A52';
  ctx.beginPath();
  ctx.roundRect(844, 412, 146, 58, 10);
  ctx.fill();
  ctx.fillStyle = '#F6F2E9';
  ctx.font = '700 18px "Space Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SET SAIL', 917, 431);
  ctx.fillStyle = '#D4886A';
  ctx.font = '700 17px "Noto Sans TC", sans-serif';
  ctx.fillText('夢 想 艦 隊', 917, 454);

  // 右側垂直船員編號 NO.XXXXXX
  ctx.save();
  ctx.translate(932, 608);
  ctx.rotate(Math.PI / 2);
  ctx.fillStyle = '#1A3A52';
  ctx.font = '700 32px "Space Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(serialNumber, 0, 0);
  ctx.restore();

  // 右側下方直排航海標語
  ctx.fillStyle = '#1A3A52';
  ctx.font = '700 20px "Space Mono", monospace';
  ctx.textAlign = 'right';
  const lines = ['WIND', 'WAVE', 'DREAM', 'FOREVER', 'YOUNG'];
  lines.forEach((word, idx) => {
    ctx.fillText(word, 992, 774 + idx * 28);
  });

  ctx.restore();
}

/** 繪製船艙圓窗與頭像（支援未上傳圖片時的文青預覽狀態） */
function drawPortholeAndPortrait(
  ctx: CanvasRenderingContext2D,
  data: CrewCardData,
  photoImage: HTMLImageElement | null,
): void {
  const cx = PORTHOLE_CENTER_X;
  const cy = PORTHOLE_CENTER_Y;
  const outerR = PORTHOLE_OUTER_RADIUS;
  const innerR = PORTHOLE_INNER_RADIUS;

  ctx.save();

  // 圓窗陰影
  ctx.fillStyle = 'rgba(18, 41, 58, 0.18)';
  ctx.beginPath();
  ctx.arc(cx + 8, cy + 12, outerR + 4, 0, Math.PI * 2);
  ctx.fill();

  // 外環（深海墨藍）
  ctx.fillStyle = '#1A3A52';
  ctx.beginPath();
  ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
  ctx.fill();

  // 外環白金細線邊框
  ctx.strokeStyle = '#F6F2E9';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, outerR - 8, 0, Math.PI * 2);
  ctx.stroke();

  // 內框雙圈
  ctx.strokeStyle = '#EFE9DC';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx, cy, innerR + 4, 0, Math.PI * 2);
  ctx.stroke();

  // 8 顆羅盤砂金鉚釘
  const rivetRingRadius = (outerR + innerR) / 2;
  for (let i = 0; i < 8; i += 1) {
    const angle = (i * Math.PI) / 4;
    const rx = cx + Math.cos(angle) * rivetRingRadius;
    const ry = cy + Math.sin(angle) * rivetRingRadius;

    ctx.fillStyle = '#C7A26B';
    ctx.strokeStyle = '#F6F2E9';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(rx, ry, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#12293A';
    ctx.beginPath();
    ctx.arc(rx, ry, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // 圓形頭像區底色
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
  ctx.clip();

  const skyGrad = ctx.createLinearGradient(cx, cy - innerR, cx, cy + innerR);
  skyGrad.addColorStop(0, '#FBF9F4');
  skyGrad.addColorStop(1, '#DCEAF1');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(cx - innerR, cy - innerR, innerR * 2, innerR * 2);

  if (photoImage && photoImage.naturalWidth > 0 && photoImage.naturalHeight > 0) {
    // 依據 cover 比例加上 zoom 與 offsetX/offsetY 繪製使用者頭像
    const diameter = innerR * 2;
    const baseScale = Math.max(
      diameter / photoImage.naturalWidth,
      diameter / photoImage.naturalHeight,
    );
    const drawScale = baseScale * data.framing.zoom;
    const drawWidth = photoImage.naturalWidth * drawScale;
    const drawHeight = photoImage.naturalHeight * drawScale;

    const maxPanX = Math.max(0, (drawWidth - diameter) / 2) + innerR * 0.25;
    const maxPanY = Math.max(0, (drawHeight - diameter) / 2) + innerR * 0.25;
    const shiftX = data.framing.offsetX * maxPanX;
    const shiftY = data.framing.offsetY * maxPanY;

    ctx.drawImage(
      photoImage,
      cx - drawWidth / 2 + shiftX,
      cy - drawHeight / 2 + shiftY,
      drawWidth,
      drawHeight,
    );
  } else {
    // 尚未上傳照片時的文青海洋預覽插畫
    ctx.fillStyle = 'rgba(61, 110, 140, 0.14)';
    ctx.beginPath();
    ctx.arc(cx, cy - 34, 58, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy + 128, 118, Math.PI, Math.PI * 2);
    ctx.fill();

    // 柔和海浪線與提示文案
    drawWaveTripleMark(ctx, cx - 54, cy + 88, 108, 36, '#3D6E8C');

    ctx.fillStyle = '#1A3A52';
    ctx.font = '700 28px "Noto Serif TC", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('拍 照 或 上 傳 頭 像', cx, cy - 2);
    ctx.fillStyle = '#506C80';
    ctx.font = '500 20px "Noto Sans TC", sans-serif';
    ctx.fillText('登錄你的專屬航海記憶', cx, cy + 36);
  }

  ctx.restore();

  // 套用文青色調濾鏡疊層
  if (photoImage && photoImage.naturalWidth > 0) {
    applyPhotoToneOverlay(ctx, data.framing.filter, cx, cy, innerR);
  }

  // 圓窗內緣極細陰影邊框
  ctx.strokeStyle = 'rgba(18, 41, 58, 0.22)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

/** 繪製中間登船成員卡片與直向日期條 */
function drawBoardingMemberCard(ctx: CanvasRenderingContext2D, data: CrewCardData): void {
  const cardX = 128;
  const cardY = 994;
  const cardW = 842;
  const cardH = 656;
  const fleet = getFleetById(data.fleetId);

  ctx.save();

  // 卡片柔和陰影
  ctx.fillStyle = 'rgba(18, 41, 58, 0.14)';
  ctx.beginPath();
  ctx.roundRect(cardX + 10, cardY + 12, cardW, cardH, 38);
  ctx.fill();

  // 左側直向深海墨藍登船日期條
  const tagX = 64;
  const tagY = 1164;
  const tagW = 68;
  const tagH = 342;
  ctx.fillStyle = '#1A3A52';
  ctx.beginPath();
  ctx.roundRect(tagX, tagY, tagW, tagH, [24, 0, 0, 24]);
  ctx.fill();

  ctx.save();
  ctx.translate(tagX + tagW / 2, tagY + tagH / 2);
  ctx.rotate(Math.PI / 2);
  ctx.fillStyle = '#F6F2E9';
  ctx.font = '700 32px "Space Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(data.boardingDate, 0, 0);
  ctx.restore();

  // 登船卡本體（象牙米白＋深海墨藍邊框）
  ctx.fillStyle = '#FBF9F4';
  ctx.strokeStyle = '#1A3A52';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, cardH, 38);
  ctx.fill();
  ctx.stroke();

  // 卡片內標題：≋ 登船成員 ≋
  drawWaveTripleMark(ctx, 278, 1040, 88, 34, '#D4886A');
  drawWaveTripleMark(ctx, 732, 1040, 88, 34, '#D4886A');

  ctx.fillStyle = '#1A3A52';
  ctx.font = '900 52px "Noto Serif TC", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('登 船 成 員', cardX + cardW / 2, 1058);

  ctx.fillStyle = '#506C80';
  ctx.font = '700 20px "Space Mono", sans-serif';
  ctx.fillText('CREW MEMBER', cardX + cardW / 2, 1100);

  // 欄位一：姓名 / 暱稱
  const row1X = 166;
  const row1Y = 1134;
  const rowW = 766;
  const row1H = 208;
  ctx.fillStyle = '#F6F2E9';
  ctx.strokeStyle = '#1A3A52';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.roundRect(row1X, row1Y, rowW, row1H, 24);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#1A3A52';
  ctx.font = '700 23px "Noto Sans TC", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('姓名/暱稱', row1X + 28, row1Y + 22);
  ctx.fillStyle = '#506C80';
  ctx.font = '500 17px "Space Mono", sans-serif';
  ctx.fillText('NAME / NICKNAME', row1X + 148, row1Y + 26);

  // 動態測量名稱寬度並自動縮放字體大小，防止超長名稱溢框
  const displayName = data.name.trim() || DEFAULT_CREW_NAME;
  let nameFontSize = 72;
  const maxNameWidth = 510;
  while (nameFontSize > 38) {
    ctx.font = `900 ${nameFontSize}px "Noto Serif TC", sans-serif`;
    if (ctx.measureText(displayName).width <= maxNameWidth) {
      break;
    }
    nameFontSize -= 4;
  }

  ctx.fillStyle = '#12293A';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(displayName, row1X + 32, row1Y + 128);

  // 右側「船員 / CREW」印記
  ctx.strokeStyle = 'rgba(26, 58, 82, 0.24)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(row1X + rowW - 178, row1Y + 46);
  ctx.lineTo(row1X + rowW - 178, row1Y + row1H - 34);
  ctx.stroke();

  ctx.fillStyle = '#1A3A52';
  ctx.font = '900 46px "Noto Serif TC", serif';
  ctx.textAlign = 'center';
  ctx.fillText('船員', row1X + rowW - 90, row1Y + 110);
  ctx.fillStyle = '#506C80';
  ctx.font = '700 20px "Space Mono", monospace';
  ctx.fillText('CREW', row1X + rowW - 90, row1Y + 158);

  // 欄位二：艦隊（南部艦隊 / 雲嘉艦隊 / 中部艦隊）
  const row2X = 166;
  const row2Y = 1366;
  const row2H = 228;
  ctx.fillStyle = '#F6F2E9';
  ctx.strokeStyle = '#1A3A52';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.roundRect(row2X, row2Y, rowW, row2H, 24);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#1A3A52';
  ctx.font = '700 23px "Noto Sans TC", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText('艦隊', row2X + 28, row2Y + 22);
  ctx.fillStyle = '#506C80';
  ctx.font = '500 17px "Space Mono", sans-serif';
  ctx.fillText('FLEET', row2X + 88, row2Y + 26);

  // 艦隊主標題（南部艦隊／雲嘉艦隊／中部艦隊）
  ctx.fillStyle = '#12293A';
  ctx.font = '900 66px "Noto Serif TC", serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(fleet.fleetTitle, row2X + 32, row2Y + 114);

  // 艦隊英文副標與航線語
  ctx.fillStyle = fleet.accentColor;
  ctx.font = '700 21px "Space Mono", "Noto Sans TC", sans-serif';
  ctx.fillText(
    `${fleet.englishLabel} · ${fleet.tagline}`,
    row2X + 32,
    row2Y + 182,
  );

  // 艦隊專屬郵戳徽章（置於欄位二中右側上方，避開右下角帆船帆頂）
  drawFleetEmblem(
    ctx,
    fleet.emblemType,
    row2X + rowW - 196,
    row2Y + 90,
    42,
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

  // 4. 登船成員卡片（先繪製，讓麻繩與大船能自然覆蓋於邊緣形成景深）
  drawBoardingMemberCard(ctx, data);

  // 5. 船艙圓窗、頭像、麻繩與水手帽（帽頂與「夢想啟航」保持清晰距離）
  drawNauticalRope(ctx, PORTHOLE_CENTER_X, PORTHOLE_CENTER_Y, PORTHOLE_OUTER_RADIUS);
  drawPortholeAndPortrait(ctx, data, photoImage);
  drawSailorCap(ctx, 434, 446, 0.85);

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
