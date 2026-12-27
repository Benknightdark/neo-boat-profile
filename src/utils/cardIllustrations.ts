import type { FleetEmblemType } from '@/types/crew';

/** 繪製文青宣紙微纖維與點狀紙質感（使用固定種子確保重繪不閃爍） */
export function drawPaperTexture(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
): void {
  let seed = 20261128;
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  ctx.save();
  for (let i = 0; i < 650; i += 1) {
    const x = nextRand() * width;
    const y = nextRand() * height;
    const r = 0.6 + nextRand() * 1.4;
    ctx.fillStyle =
      nextRand() > 0.5 ? 'rgba(26, 58, 82, 0.032)' : 'rgba(255, 255, 255, 0.28)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.lineWidth = 1.2;
  for (let i = 0; i < 120; i += 1) {
    const x = nextRand() * width;
    const y = nextRand() * height;
    const len = 8 + nextRand() * 18;
    const angle = nextRand() * Math.PI;
    ctx.strokeStyle =
      nextRand() > 0.4 ? 'rgba(26, 58, 82, 0.025)' : 'rgba(255, 255, 255, 0.22)';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len);
    ctx.stroke();
  }
  ctx.restore();
}

/** 繪製三重手繪波浪紋飾（呼應參考圖左標記與登船成員兩側飾紋） */
export function drawWaveTripleMark(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  color: string,
): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(3, height * 0.14);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const gap = height / 2;
  const amp = height * 0.16;

  for (let row = 0; row < 3; row += 1) {
    const cy = y + row * gap;
    ctx.beginPath();
    ctx.moveTo(x, cy);
    ctx.bezierCurveTo(
      x + width * 0.18,
      cy - amp,
      x + width * 0.32,
      cy + amp,
      x + width * 0.5,
      cy,
    );
    ctx.bezierCurveTo(
      x + width * 0.68,
      cy - amp,
      x + width * 0.82,
      cy + amp,
      x + width,
      cy,
    );
    ctx.stroke();
  }
  ctx.restore();
}

/** 繪製翱翔於海空之間的海鷗剪影 */
export function drawSeagulls(ctx: CanvasRenderingContext2D): void {
  const drawSingleGull = (cx: number, cy: number, scale: number, tilt: number) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(tilt);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#1A3A52';
    ctx.beginPath();
    ctx.moveTo(-48, 8);
    ctx.quadraticCurveTo(-22, -18, 0, -2);
    ctx.quadraticCurveTo(22, -22, 52, -4);
    ctx.quadraticCurveTo(22, -6, 2, 10);
    ctx.quadraticCurveTo(-18, -4, -48, 8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  drawSingleGull(812, 412, 1.05, -0.14);
  drawSingleGull(210, 622, 0.88, 0.12);
  drawSingleGull(268, 565, 0.56, 0.05);
}

/** 繪製斜戴於船艙圓窗左上方的文青手繪水手帽 */
export function drawSailorCap(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale = 0.85,
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.38);
  ctx.scale(scale, scale);

  // 柔和紙感陰影
  ctx.fillStyle = 'rgba(18, 41, 58, 0.16)';
  ctx.beginPath();
  ctx.ellipse(6, 24, 152, 48, 0, 0, Math.PI * 2);
  ctx.fill();

  // 帽身（溫潤米白）
  ctx.fillStyle = '#FBF9F4';
  ctx.strokeStyle = '#1A3A52';
  ctx.lineWidth = 7;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-142, 6);
  ctx.bezierCurveTo(-148, -76, -54, -104, 14, -98);
  ctx.bezierCurveTo(96, -92, 146, -46, 138, 12);
  ctx.quadraticCurveTo(0, 34, -142, 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 帽頂右側暖陽陶橘立體飾面
  ctx.fillStyle = '#D4886A';
  ctx.beginPath();
  ctx.moveTo(42, -91);
  ctx.bezierCurveTo(104, -76, 138, -36, 134, 8);
  ctx.quadraticCurveTo(86, 16, 44, 12);
  ctx.bezierCurveTo(64, -24, 62, -62, 42, -91);
  ctx.closePath();
  ctx.fill();

  // 重新勾勒帽身外線條
  ctx.beginPath();
  ctx.moveTo(-142, 6);
  ctx.bezierCurveTo(-148, -76, -54, -104, 14, -98);
  ctx.bezierCurveTo(96, -92, 146, -46, 138, 12);
  ctx.quadraticCurveTo(0, 34, -142, 6);
  ctx.stroke();

  // 深海墨藍帽帶
  ctx.fillStyle = '#1A3A52';
  ctx.beginPath();
  ctx.moveTo(-132, 6);
  ctx.quadraticCurveTo(0, 32, 132, 10);
  ctx.lineTo(124, 34);
  ctx.quadraticCurveTo(0, 56, -124, 30);
  ctx.closePath();
  ctx.fill();

  // 暖陽陶橘帽沿下緣線
  ctx.strokeStyle = '#D4886A';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-116, 26);
  ctx.quadraticCurveTo(0, 50, 118, 28);
  ctx.stroke();

  // 帽正中船錨小徽記
  ctx.save();
  ctx.translate(-2, -38);
  ctx.strokeStyle = '#1A3A52';
  ctx.lineWidth = 5.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.arc(0, -16, 6, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -10);
  ctx.lineTo(0, 18);
  ctx.moveTo(-12, -2);
  ctx.lineTo(12, -2);
  ctx.moveTo(-19, 6);
  ctx.quadraticCurveTo(0, 24, 19, 6);
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

/** 繪製垂掛於船艙圓窗下緣的雙股編織麻繩 */
export function drawNauticalRope(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerRadius: number,
): void {
  const leftX = cx - outerRadius - 4;
  const rightX = cx + outerRadius + 4;
  const anchorY = cy + 16;
  const sagY = cy + outerRadius + 50;

  ctx.save();
  // 外層深海墨藍繩身描邊
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#1A3A52';
  ctx.lineWidth = 22;
  ctx.beginPath();
  ctx.moveTo(leftX, anchorY);
  ctx.bezierCurveTo(leftX + 14, sagY - 12, cx - 130, sagY + 8, cx, sagY + 8);
  ctx.bezierCurveTo(cx + 130, sagY + 8, rightX - 14, sagY - 12, rightX, anchorY);
  ctx.stroke();

  // 內層溫潤麻繩底色
  ctx.strokeStyle = '#EFE9DC';
  ctx.lineWidth = 15;
  ctx.stroke();

  // 麻繩編織斜紋節點
  const steps = 38;
  const getPointOnRope = (t: number): { x: number; y: number } => {
    const u = 1 - t;
    // 單一三次貝茲曲線近似貼合圓窗下緣的 U 型懸垂繩
    const p0 = { x: leftX, y: anchorY };
    const p1 = { x: leftX + 26, y: sagY + 28 };
    const p2 = { x: rightX - 26, y: sagY + 28 };
    const p3 = { x: rightX, y: anchorY };
    return {
      x:
        u * u * u * p0.x +
        3 * u * u * t * p1.x +
        3 * u * t * t * p2.x +
        t * t * t * p3.x,
      y:
        u * u * u * p0.y +
        3 * u * u * t * p1.y +
        3 * u * t * t * p2.y +
        t * t * t * p3.y,
    };
  };

  ctx.strokeStyle = '#1A3A52';
  ctx.lineWidth = 3.2;
  for (let i = 1; i < steps; i += 1) {
    const pA = getPointOnRope(i / steps);
    const pB = getPointOnRope((i + 0.5) / steps);
    const dx = pB.x - pA.x;
    const dy = pB.y - pA.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    ctx.beginPath();
    ctx.moveTo(pA.x - nx * 8 - (dx / len) * 4, pA.y - ny * 8 - (dy / len) * 4);
    ctx.lineTo(pA.x + nx * 8 + (dx / len) * 4, pA.y + ny * 8 + (dy / len) * 4);
    ctx.stroke();
  }

  // 左右圓窗金屬繩耳扣環
  for (const xPos of [leftX, rightX]) {
    ctx.fillStyle = '#C7A26B';
    ctx.strokeStyle = '#1A3A52';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(xPos, anchorY, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

/** 繪製左下角燈塔剪影與港灣繫纜樁（致敬參考圖左下港灣結構） */
export function drawHarborBollardAndLighthouse(ctx: CanvasRenderingContext2D): void {
  ctx.save();

  // 左側遠景燈塔與島嶼剪影
  ctx.fillStyle = 'rgba(26, 58, 82, 0.85)';
  ctx.beginPath();
  ctx.moveTo(28, 1742);
  ctx.lineTo(42, 1656);
  ctx.lineTo(66, 1656);
  ctx.lineTo(80, 1742);
  ctx.closePath();
  ctx.fill();
  // 燈塔頂室與尖頂
  ctx.fillRect(38, 1638, 32, 18);
  ctx.beginPath();
  ctx.moveTo(35, 1638);
  ctx.lineTo(54, 1618);
  ctx.lineTo(73, 1638);
  ctx.closePath();
  ctx.fill();

  // 燈塔發光光束（文青柔和米白）
  const beamGrad = ctx.createLinearGradient(54, 1646, 200, 1620);
  beamGrad.addColorStop(0, 'rgba(251, 249, 244, 0.42)');
  beamGrad.addColorStop(1, 'rgba(251, 249, 244, 0)');
  ctx.fillStyle = beamGrad;
  ctx.beginPath();
  ctx.moveTo(64, 1646);
  ctx.lineTo(206, 1608);
  ctx.lineTo(206, 1672);
  ctx.closePath();
  ctx.fill();

  // 港灣石墩與碼頭平台
  ctx.fillStyle = '#1A3A52';
  ctx.beginPath();
  ctx.moveTo(0, 1732);
  ctx.lineTo(310, 1708);
  ctx.lineTo(385, 1785);
  ctx.lineTo(385, 1858);
  ctx.lineTo(0, 1858);
  ctx.closePath();
  ctx.fill();

  // 石墩高光面（呼應橘暖線條對比）
  ctx.fillStyle = '#D4886A';
  ctx.beginPath();
  ctx.moveTo(0, 1736);
  ctx.lineTo(302, 1712);
  ctx.lineTo(324, 1732);
  ctx.lineTo(0, 1756);
  ctx.closePath();
  ctx.fill();

  // 繫纜樁本體
  ctx.fillStyle = '#12293A';
  ctx.strokeStyle = '#F6F2E9';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(82, 1666, 74, 86, 18);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(119, 1668, 46, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 纏繞繫纜樁的麻繩
  ctx.strokeStyle = '#EFE9DC';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(76, 1712);
  ctx.quadraticCurveTo(120, 1732, 164, 1712);
  ctx.moveTo(76, 1728);
  ctx.quadraticCurveTo(120, 1748, 166, 1726);
  ctx.moveTo(158, 1722);
  ctx.quadraticCurveTo(222, 1756, 266, 1848);
  ctx.stroke();

  ctx.restore();
}

/** 繪製右下角乘風破浪的文青大帆船（致敬參考圖右下角帆船構圖） */
export function drawCardSailingShip(ctx: CanvasRenderingContext2D): void {
  ctx.save();

  // 船尾與船底海浪白沫襯底
  ctx.fillStyle = '#FBF9F4';
  ctx.beginPath();
  ctx.moveTo(492, 1764);
  ctx.quadraticCurveTo(600, 1796, 760, 1808);
  ctx.quadraticCurveTo(920, 1816, 1054, 1764);
  ctx.quadraticCurveTo(960, 1844, 760, 1842);
  ctx.quadraticCurveTo(580, 1838, 492, 1764);
  ctx.closePath();
  ctx.fill();

  // 後方主桅與前斜桅杆
  ctx.strokeStyle = '#1A3A52';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  // 主桅杆
  ctx.moveTo(816, 1682);
  ctx.lineTo(816, 1456);
  // 副桅杆
  ctx.moveTo(954, 1664);
  ctx.lineTo(964, 1446);
  // 船首斜桅
  ctx.moveTo(576, 1696);
  ctx.lineTo(506, 1638);
  ctx.stroke();

  // 主帆（三角帆，米白基底＋陶橘圓章＋海浪符碼）
  ctx.fillStyle = '#FBF9F4';
  ctx.strokeStyle = '#1A3A52';
  ctx.lineWidth = 5.5;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(814, 1468);
  ctx.quadraticCurveTo(702, 1524, 620, 1628);
  ctx.quadraticCurveTo(726, 1638, 814, 1636);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 主帆內陶橘帆紋點綴
  ctx.fillStyle = '#D4886A';
  ctx.beginPath();
  ctx.arc(746, 1574, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#FBF9F4';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(726, 1572);
  ctx.quadraticCurveTo(736, 1564, 746, 1572);
  ctx.quadraticCurveTo(756, 1580, 766, 1572);
  ctx.moveTo(728, 1584);
  ctx.quadraticCurveTo(738, 1576, 746, 1584);
  ctx.quadraticCurveTo(754, 1592, 764, 1584);
  ctx.stroke();

  // 後帆（直幅矩形帆，書寫「夢想」二字呼應參考圖右側字旗）
  ctx.fillStyle = '#EFE9DC';
  ctx.strokeStyle = '#1A3A52';
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.moveTo(892, 1470);
  ctx.quadraticCurveTo(942, 1460, 1004, 1456);
  ctx.quadraticCurveTo(1006, 1554, 996, 1656);
  ctx.quadraticCurveTo(942, 1658, 888, 1648);
  ctx.quadraticCurveTo(898, 1558, 892, 1470);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 後帆頂部與底部陶橘飾條
  ctx.fillStyle = '#D4886A';
  ctx.fillRect(894, 1472, 106, 12);
  ctx.fillRect(890, 1638, 102, 12);

  // 後帆直排漢字「夢想」
  ctx.fillStyle = '#1A3A52';
  ctx.font = '900 54px "Noto Serif TC", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('夢', 946, 1534);
  ctx.fillText('想', 946, 1596);

  // 船艙與舵輪細節
  ctx.fillStyle = '#F6F2E9';
  ctx.strokeStyle = '#1A3A52';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(648, 1696);
  ctx.lineTo(688, 1650);
  ctx.lineTo(824, 1650);
  ctx.lineTo(848, 1696);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 船艙窗框
  ctx.fillStyle = '#3D6E8C';
  ctx.beginPath();
  ctx.moveTo(676, 1686);
  ctx.lineTo(698, 1660);
  ctx.lineTo(754, 1660);
  ctx.lineTo(754, 1686);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.rect(766, 1660, 50, 26);
  ctx.fill();

  // 主船身（暖陽陶橘配深海墨藍龍骨線）
  ctx.fillStyle = '#D4886A';
  ctx.strokeStyle = '#1A3A52';
  ctx.lineWidth = 6;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(548, 1694);
  ctx.quadraticCurveTo(776, 1684, 1004, 1656);
  ctx.lineTo(966, 1776);
  ctx.quadraticCurveTo(790, 1812, 608, 1782);
  ctx.quadraticCurveTo(568, 1742, 548, 1694);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 船身下部深海墨藍水線塗裝
  ctx.fillStyle = '#1A3A52';
  ctx.beginPath();
  ctx.moveTo(584, 1748);
  ctx.quadraticCurveTo(784, 1766, 976, 1732);
  ctx.lineTo(964, 1776);
  ctx.quadraticCurveTo(790, 1810, 610, 1782);
  ctx.closePath();
  ctx.fill();

  // 船身圓窗舷窗（3 顆）
  for (const [px, py] of [
    [664, 1724],
    [728, 1728],
    [792, 1726],
  ] as const) {
    ctx.fillStyle = '#FBF9F4';
    ctx.strokeStyle = '#1A3A52';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.arc(px, py, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // 船側邊垂掛繩紋
  ctx.strokeStyle = '#EFE9DC';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(566, 1702);
  ctx.quadraticCurveTo(646, 1756, 738, 1706);
  ctx.quadraticCurveTo(834, 1748, 944, 1684);
  ctx.stroke();

  // 前方白色動態海浪飛沫（包覆船頭與吃水線）
  ctx.fillStyle = '#FBF9F4';
  ctx.strokeStyle = '#3D6E8C';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(518, 1744);
  ctx.quadraticCurveTo(564, 1712, 616, 1752);
  ctx.quadraticCurveTo(698, 1796, 804, 1776);
  ctx.quadraticCurveTo(912, 1758, 1028, 1740);
  ctx.quadraticCurveTo(954, 1814, 792, 1816);
  ctx.quadraticCurveTo(632, 1818, 518, 1744);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

/** 依所選艦隊繪製專屬航海郵戳印章 */
export function drawFleetEmblem(
  ctx: CanvasRenderingContext2D,
  emblemType: FleetEmblemType,
  cx: number,
  cy: number,
  radius: number,
  color: string,
): void {
  ctx.save();
  ctx.translate(cx, cy);

  // 郵戳外虛線圈與實線內圈
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.5;
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.setLineDash([]);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, radius - 7, 0, Math.PI * 2);
  ctx.stroke();

  // 依類型繪製幾何航海圖樣
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (emblemType === 'lighthouse') {
    // 南部艦隊：燈塔圖樣
    ctx.beginPath();
    ctx.moveTo(-10, 18);
    ctx.lineTo(-6, -8);
    ctx.lineTo(6, -8);
    ctx.lineTo(10, 18);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-8, -8);
    ctx.lineTo(0, -18);
    ctx.lineTo(8, -8);
    ctx.stroke();
    // 光芒線
    ctx.beginPath();
    ctx.moveTo(12, -11);
    ctx.lineTo(20, -14);
    ctx.moveTo(12, -6);
    ctx.lineTo(20, -6);
    ctx.moveTo(-12, -11);
    ctx.lineTo(-20, -14);
    ctx.stroke();
  } else if (emblemType === 'compass') {
    // 雲嘉艦隊：羅盤星芒圖樣
    ctx.beginPath();
    ctx.moveTo(0, -20);
    ctx.lineTo(5, -5);
    ctx.lineTo(20, 0);
    ctx.lineTo(5, 5);
    ctx.lineTo(0, 20);
    ctx.lineTo(-5, 5);
    ctx.lineTo(-20, 0);
    ctx.lineTo(-5, -5);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (emblemType === 'sail') {
    // 中部艦隊：雙帆乘風圖樣
    ctx.beginPath();
    ctx.moveTo(0, -19);
    ctx.lineTo(0, 12);
    ctx.moveTo(0, -17);
    ctx.quadraticCurveTo(16, -4, 15, 10);
    ctx.lineTo(0, 10);
    ctx.moveTo(-3, -10);
    ctx.quadraticCurveTo(-15, 0, -14, 10);
    ctx.lineTo(-3, 10);
    ctx.moveTo(-18, 15);
    ctx.quadraticCurveTo(0, 21, 18, 15);
    ctx.stroke();
  } else if (emblemType === 'paw') {
    // 萌獸艦隊：簡約掌印圖樣
    ctx.beginPath();
    ctx.moveTo(0, 14);
    ctx.bezierCurveTo(-11, 14, -12, 4, -7, 0);
    ctx.bezierCurveTo(-3, -3, 3, -3, 7, 0);
    ctx.bezierCurveTo(12, 4, 11, 14, 0, 14);
    ctx.closePath();
    ctx.fill();

    const toes = [
      [-12, -3, -0.35],
      [-5, -11, -0.14],
      [5, -11, 0.14],
      [12, -3, 0.35],
    ] as const;
    for (const [tx, ty, rot] of toes) {
      ctx.beginPath();
      ctx.ellipse(tx, ty, 3.6, 4.8, rot, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // 支援艦隊：經典航海救生圈圖樣
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 8, 0, Math.PI * 2);
    ctx.stroke();

    // 四向固定綁帶
    for (const angle of [0, Math.PI / 2, Math.PI, (Math.PI * 3) / 2]) {
      ctx.save();
      ctx.rotate(angle);
      ctx.fillRect(8, -2.6, 8, 5.2);
      ctx.restore();
    }
  }

  ctx.restore();
}
