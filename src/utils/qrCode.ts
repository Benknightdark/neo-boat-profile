/**
 * 純 TypeScript ISO/IEC 18004 QR Code 編碼器（Byte Mode、Error Correction Level H）
 * 支援 Version 1–10，零外部執行期依賴，並額外輸出功能性圖案保護遮罩供圖像融合演算法使用。
 */

/** 船員證 QR Code 預設導向網址 */
export const CREW_CARD_QR_URL = 'https://neo-map.vercel.app/';

/** QR Code 邏輯矩陣與功能性圖案保護遮罩 */
export interface QrMatrix {
  readonly version: number;
  readonly size: number;
  readonly modules: readonly (readonly boolean[])[];
  readonly protectedMask: readonly (readonly boolean[])[];
}

interface VersionSpec {
  readonly version: number;
  readonly totalCodewords: number;
  readonly ecPerBlock: number;
  /** [區塊數, 每區塊資料碼字數] */
  readonly groups: readonly (readonly [number, number])[];
  readonly alignmentPositions: readonly number[];
}

/** ISO/IEC 18004 Table 9 — Version 1–10, Error Correction Level H (30% 容錯) */
const VERSION_SPECS_H: readonly VersionSpec[] = [
  { version: 1, totalCodewords: 26, ecPerBlock: 17, groups: [[1, 9]], alignmentPositions: [] },
  {
    version: 2,
    totalCodewords: 44,
    ecPerBlock: 28,
    groups: [[1, 16]],
    alignmentPositions: [6, 18],
  },
  {
    version: 3,
    totalCodewords: 70,
    ecPerBlock: 22,
    groups: [[2, 13]],
    alignmentPositions: [6, 22],
  },
  {
    version: 4,
    totalCodewords: 100,
    ecPerBlock: 16,
    groups: [[4, 9]],
    alignmentPositions: [6, 26],
  },
  {
    version: 5,
    totalCodewords: 134,
    ecPerBlock: 22,
    groups: [
      [2, 11],
      [2, 12],
    ],
    alignmentPositions: [6, 30],
  },
  {
    version: 6,
    totalCodewords: 172,
    ecPerBlock: 28,
    groups: [[4, 15]],
    alignmentPositions: [6, 34],
  },
  {
    version: 7,
    totalCodewords: 196,
    ecPerBlock: 26,
    groups: [
      [4, 13],
      [1, 14],
    ],
    alignmentPositions: [6, 22, 38],
  },
  {
    version: 8,
    totalCodewords: 242,
    ecPerBlock: 26,
    groups: [
      [4, 14],
      [2, 15],
    ],
    alignmentPositions: [6, 24, 42],
  },
  {
    version: 9,
    totalCodewords: 292,
    ecPerBlock: 24,
    groups: [
      [4, 12],
      [4, 13],
    ],
    alignmentPositions: [6, 26, 46],
  },
  {
    version: 10,
    totalCodewords: 346,
    ecPerBlock: 28,
    groups: [
      [6, 15],
      [2, 16],
    ],
    alignmentPositions: [6, 28, 50],
  },
];

/** Error Correction Level H 的格式資訊兩位元代碼 */
const EC_LEVEL_H_BITS = 0b10;
const MODE_BYTE = 0b0100;
const FORMAT_MASK = 0x5412;
const FORMAT_GENERATOR = 0x537;
const VERSION_GENERATOR = 0x1f25;
const GF_PRIMITIVE = 0x11d;

/** 建立 GF(2^8) 指數與對數查表 */
const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);

(() => {
  let value = 1;
  for (let i = 0; i < 255; i += 1) {
    GF_EXP[i] = value;
    GF_LOG[value] = i;
    value <<= 1;
    if (value & 0x100) {
      value ^= GF_PRIMITIVE;
    }
  }
  for (let i = 255; i < 512; i += 1) {
    GF_EXP[i] = GF_EXP[i - 255] ?? 0;
  }
})();

function gfMultiply(a: number, b: number): number {
  if (a === 0 || b === 0) {
    return 0;
  }
  return GF_EXP[(GF_LOG[a] ?? 0) + (GF_LOG[b] ?? 0)] ?? 0;
}

/** 產生指定次數的 Reed-Solomon 生成多項式（高次項在索引 0） */
function buildGeneratorPoly(degree: number): Uint8Array {
  let poly = new Uint8Array([1]);
  for (let i = 0; i < degree; i += 1) {
    const next = new Uint8Array(poly.length + 1);
    const factor = GF_EXP[i] ?? 1;
    for (let j = 0; j < poly.length; j += 1) {
      const coeff = poly[j] ?? 0;
      next[j] = (next[j] ?? 0) ^ coeff;
      next[j + 1] = (next[j + 1] ?? 0) ^ gfMultiply(coeff, factor);
    }
    poly = next;
  }
  return poly;
}

/** 計算單一資料區塊的 Reed-Solomon 錯誤更正碼字 */
function computeReedSolomonEc(data: Uint8Array, ecCount: number): Uint8Array {
  const generator = buildGeneratorPoly(ecCount);
  const remainder = new Uint8Array(ecCount);

  for (let i = 0; i < data.length; i += 1) {
    const factor = (data[i] ?? 0) ^ (remainder[0] ?? 0);
    remainder.copyWithin(0, 1);
    remainder[ecCount - 1] = 0;
    if (factor !== 0) {
      for (let j = 0; j < ecCount; j += 1) {
        remainder[j] = (remainder[j] ?? 0) ^ gfMultiply(generator[j + 1] ?? 0, factor);
      }
    }
  }
  return remainder;
}

/** 計算版本可容納之總資料碼字數 */
function getDataCodewordCount(spec: VersionSpec): number {
  let total = 0;
  for (const [blockCount, dataPerBlock] of spec.groups) {
    total += blockCount * dataPerBlock;
  }
  return total;
}

/** 依 UTF-8 位元組長度挑選最小可容納的 Version (1–10, Level H) */
function selectVersionSpec(byteLength: number): VersionSpec {
  for (const spec of VERSION_SPECS_H) {
    const countBits = spec.version <= 9 ? 8 : 16;
    const totalBitsCapacity = getDataCodewordCount(spec) * 8;
    const requiredBits = 4 + countBits + byteLength * 8;
    if (requiredBits <= totalBitsCapacity) {
      return spec;
    }
  }
  throw new Error(
    `QR Code 文字長度（${byteLength} bytes）超出目前支援上限（Version 10, Level H）。`,
  );
}

/** 依 Byte Mode 編碼資料並補齊 0xEC / 0x11 填充位元組 */
function encodeDataCodewords(bytes: Uint8Array, spec: VersionSpec): Uint8Array {
  const dataCapacity = getDataCodewordCount(spec);
  const bits: number[] = [];

  const appendBits = (value: number, length: number) => {
    for (let i = length - 1; i >= 0; i -= 1) {
      bits.push((value >>> i) & 1);
    }
  };

  const countBits = spec.version <= 9 ? 8 : 16;
  appendBits(MODE_BYTE, 4);
  appendBits(bytes.length, countBits);
  for (let i = 0; i < bytes.length; i += 1) {
    appendBits(bytes[i] ?? 0, 8);
  }

  // 結尾符號最多補 4 個 0
  const maxBits = dataCapacity * 8;
  const terminatorLength = Math.min(4, maxBits - bits.length);
  appendBits(0, terminatorLength);

  // 對齊位元組邊界
  while (bits.length % 8 !== 0) {
    bits.push(0);
  }

  const codewords = new Uint8Array(dataCapacity);
  const usedBytes = bits.length / 8;
  for (let i = 0; i < usedBytes; i += 1) {
    let byte = 0;
    for (let b = 0; b < 8; b += 1) {
      byte = (byte << 1) | (bits[i * 8 + b] ?? 0);
    }
    codewords[i] = byte;
  }

  let padIndex = 0;
  for (let i = usedBytes; i < dataCapacity; i += 1) {
    codewords[i] = padIndex % 2 === 0 ? 0xec : 0x11;
    padIndex += 1;
  }
  return codewords;
}

/** 分割區塊、計算 RS 錯誤更正碼並依 ISO 規範交錯排列 */
function buildInterleavedCodewords(dataCodewords: Uint8Array, spec: VersionSpec): Uint8Array {
  const dataBlocks: Uint8Array[] = [];
  const ecBlocks: Uint8Array[] = [];
  let cursor = 0;
  let maxDataLength = 0;

  for (const [blockCount, dataPerBlock] of spec.groups) {
    for (let b = 0; b < blockCount; b += 1) {
      const block = dataCodewords.slice(cursor, cursor + dataPerBlock);
      cursor += dataPerBlock;
      dataBlocks.push(block);
      ecBlocks.push(computeReedSolomonEc(block, spec.ecPerBlock));
      if (dataPerBlock > maxDataLength) {
        maxDataLength = dataPerBlock;
      }
    }
  }

  const result = new Uint8Array(spec.totalCodewords);
  let outIdx = 0;

  for (let i = 0; i < maxDataLength; i += 1) {
    for (const block of dataBlocks) {
      if (i < block.length) {
        result[outIdx] = block[i] ?? 0;
        outIdx += 1;
      }
    }
  }

  for (let i = 0; i < spec.ecPerBlock; i += 1) {
    for (const ecBlock of ecBlocks) {
      result[outIdx] = ecBlock[i] ?? 0;
      outIdx += 1;
    }
  }

  return result;
}

/** 計算 15-bit BCH(15,5) 格式資訊（XOR 0x5412，bit 14 為 MSB） */
function computeFormatBits(maskPattern: number): number {
  const data = (EC_LEVEL_H_BITS << 3) | maskPattern;
  let rem = data << 10;
  for (let i = 4; i >= 0; i -= 1) {
    if ((rem >>> (i + 10)) & 1) {
      rem ^= FORMAT_GENERATOR << i;
    }
  }
  return ((data << 10) | rem) ^ FORMAT_MASK;
}

/** 計算 Version 7+ 之 18-bit BCH(18,6) 版本資訊（bit 17 為 MSB） */
function computeVersionBits(version: number): number {
  let rem = version << 12;
  for (let i = 5; i >= 0; i -= 1) {
    if ((rem >>> (i + 12)) & 1) {
      rem ^= VERSION_GENERATOR << i;
    }
  }
  return (version << 12) | rem;
}

function createBooleanGrid(size: number): boolean[][] {
  return Array.from({ length: size }, () => Array<boolean>(size).fill(false));
}

function setProtected(
  modules: boolean[][],
  protectedMask: boolean[][],
  row: number,
  col: number,
  isDark: boolean,
): void {
  const modRow = modules[row];
  const maskRow = protectedMask[row];
  if (modRow && maskRow) {
    modRow[col] = isDark;
    maskRow[col] = true;
  }
}

/** 繪製 7×7 定位圖案與 1 模組白色分隔線，全數標記為保護區 */
function placeFinderWithSeparator(
  modules: boolean[][],
  protectedMask: boolean[][],
  topRow: number,
  leftCol: number,
  size: number,
): void {
  for (let dr = -1; dr <= 7; dr += 1) {
    for (let dc = -1; dc <= 7; dc += 1) {
      const r = topRow + dr;
      const c = leftCol + dc;
      if (r < 0 || r >= size || c < 0 || c >= size) {
        continue;
      }
      const inOuterRing =
        dr === 0 || dr === 6 || dc === 0 || dc === 6;
      const inCenterCore = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
      const inFinder = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
      const isDark = inFinder && (inOuterRing || inCenterCore);
      setProtected(modules, protectedMask, r, c, isDark);
    }
  }
}

/** 繪製 5×5 校正圖案並標記為保護區 */
function placeAlignmentPattern(
  modules: boolean[][],
  protectedMask: boolean[][],
  centerRow: number,
  centerCol: number,
): void {
  for (let dr = -2; dr <= 2; dr += 1) {
    for (let dc = -2; dc <= 2; dc += 1) {
      const dist = Math.max(Math.abs(dr), Math.abs(dc));
      setProtected(modules, protectedMask, centerRow + dr, centerCol + dc, dist !== 1);
    }
  }
}

/** 寫入格式資訊兩份備援區域（位元 14 MSB 置於 (8, 0) 與 (size - 1, 8)） */
function writeFormatInformation(
  modules: boolean[][],
  protectedMask: boolean[][],
  size: number,
  maskPattern: number,
): void {
  const formatBits = computeFormatBits(maskPattern);
  const bitAt = (index: number) => ((formatBits >>> index) & 1) === 1;

  // 副本一：左上角定位圖案周邊
  for (let i = 0; i <= 5; i += 1) {
    setProtected(modules, protectedMask, 8, i, bitAt(14 - i));
  }
  setProtected(modules, protectedMask, 8, 7, bitAt(8));
  setProtected(modules, protectedMask, 8, 8, bitAt(7));
  setProtected(modules, protectedMask, 7, 8, bitAt(6));
  for (let i = 0; i <= 5; i += 1) {
    setProtected(modules, protectedMask, 5 - i, 8, bitAt(5 - i));
  }

  // 副本二：左下角直排與右上角橫排
  for (let i = 0; i < 7; i += 1) {
    setProtected(modules, protectedMask, size - 1 - i, 8, bitAt(14 - i));
  }
  for (let i = 0; i < 8; i += 1) {
    setProtected(modules, protectedMask, 8, size - 8 + i, bitAt(7 - i));
  }
}

/** 寫入所有功能性圖案（定位角、分隔線、時序線、校正圖案、暗模組、格式區與版本區） */
function placeFunctionPatterns(
  modules: boolean[][],
  protectedMask: boolean[][],
  spec: VersionSpec,
  size: number,
): void {
  // 3 個定位圖案與分隔線
  placeFinderWithSeparator(modules, protectedMask, 0, 0, size);
  placeFinderWithSeparator(modules, protectedMask, 0, size - 7, size);
  placeFinderWithSeparator(modules, protectedMask, size - 7, 0, size);

  // 第 6 列與第 6 行時序線
  for (let i = 8; i < size - 8; i += 1) {
    const isDark = i % 2 === 0;
    setProtected(modules, protectedMask, 6, i, isDark);
    setProtected(modules, protectedMask, i, 6, isDark);
  }

  // 校正圖案（略過與三個定位角重疊的角落）
  const coords = spec.alignmentPositions;
  const lastIdx = coords.length - 1;
  for (let ri = 0; ri < coords.length; ri += 1) {
    for (let ci = 0; ci < coords.length; ci += 1) {
      const overlapsFinder =
        (ri === 0 && ci === 0) ||
        (ri === 0 && ci === lastIdx) ||
        (ri === lastIdx && ci === 0);
      if (overlapsFinder) {
        continue;
      }
      placeAlignmentPattern(modules, protectedMask, coords[ri] ?? 0, coords[ci] ?? 0);
    }
  }

  // 固定暗模組
  setProtected(modules, protectedMask, size - 8, 8, true);

  // 預先保留格式資訊區域（稍後會依最佳 Mask 寫入實際位元）
  writeFormatInformation(modules, protectedMask, size, 0);

  // Version 7+ 版本資訊
  if (spec.version >= 7) {
    const versionBits = computeVersionBits(spec.version);
    for (let i = 0; i < 18; i += 1) {
      const bit = ((versionBits >>> i) & 1) === 1;
      const a = Math.floor(i / 3);
      const b = i % 3;
      setProtected(modules, protectedMask, size - 11 + b, a, bit);
      setProtected(modules, protectedMask, a, size - 11 + b, bit);
    }
  }
}

/** 依雙欄之字形順序從右下角填入交錯資料與錯誤更正位元 */
function placeDataBits(
  modules: boolean[][],
  protectedMask: boolean[][],
  codewords: Uint8Array,
  size: number,
): void {
  const totalBits = codewords.length * 8;
  let bitIndex = 0;
  let upward = true;

  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) {
      right = 5;
    }
    for (let step = 0; step < size; step += 1) {
      const row = upward ? size - 1 - step : step;
      const modRow = modules[row];
      const maskRow = protectedMask[row];
      if (!modRow || !maskRow) {
        continue;
      }
      for (let offset = 0; offset < 2; offset += 1) {
        const col = right - offset;
        if (maskRow[col]) {
          continue;
        }
        let isDark = false;
        if (bitIndex < totalBits) {
          const byte = codewords[bitIndex >>> 3] ?? 0;
          isDark = ((byte >>> (7 - (bitIndex & 7))) & 1) === 1;
          bitIndex += 1;
        }
        modRow[col] = isDark;
      }
    }
    upward = !upward;
  }
}

/** 判斷指定座標於特定 Mask Pattern 是否需反轉 */
function shouldInvertModule(maskPattern: number, row: number, col: number): boolean {
  switch (maskPattern) {
    case 0:
      return (row + col) % 2 === 0;
    case 1:
      return row % 2 === 0;
    case 2:
      return col % 3 === 0;
    case 3:
      return (row + col) % 3 === 0;
    case 4:
      return (Math.floor(row / 2) + Math.floor(col / 3)) % 2 === 0;
    case 5:
      return ((row * col) % 2) + ((row * col) % 3) === 0;
    case 6:
      return (((row * col) % 2) + ((row * col) % 3)) % 2 === 0;
    case 7:
      return (((row + col) % 2) + ((row * col) % 3)) % 2 === 0;
    default:
      return false;
  }
}

/** 套用 Mask 至非保護資料模組並重寫格式資訊 */
function applyMask(
  baseModules: boolean[][],
  protectedMask: boolean[][],
  size: number,
  maskPattern: number,
): boolean[][] {
  const masked = baseModules.map((row, r) =>
    row.map((val, c) =>
      protectedMask[r]?.[c] ? val : shouldInvertModule(maskPattern, r, c) ? !val : val,
    ),
  );
  // 格式資訊本身也是 protected，直接覆寫到複本即可
  const copyMask = protectedMask.map((row) => [...row]);
  writeFormatInformation(masked, copyMask, size, maskPattern);
  return masked;
}

/** 計算一列或一行中的連續同色懲罰與類定位圖案懲罰 */
function scoreLinePenalty(line: readonly boolean[]): number {
  let penalty = 0;

  // 規則 1：連續 >= 5 同色模組
  let runLength = 1;
  for (let i = 1; i < line.length; i += 1) {
    if (line[i] === line[i - 1]) {
      runLength += 1;
    } else {
      if (runLength >= 5) {
        penalty += 3 + (runLength - 5);
      }
      runLength = 1;
    }
  }
  if (runLength >= 5) {
    penalty += 3 + (runLength - 5);
  }

  // 規則 3：1:1:3:1:1 類定位圖案搭配 4 格空白（共 11 模組）
  const patternA = [true, false, true, true, true, false, true, false, false, false, false];
  const patternB = [false, false, false, false, true, false, true, true, true, false, true];
  for (let i = 0; i <= line.length - 11; i += 1) {
    let matchA = true;
    let matchB = true;
    for (let k = 0; k < 11; k += 1) {
      const value = line[i + k];
      if (value !== patternA[k]) {
        matchA = false;
      }
      if (value !== patternB[k]) {
        matchB = false;
      }
      if (!matchA && !matchB) {
        break;
      }
    }
    if (matchA || matchB) {
      penalty += 40;
    }
  }

  return penalty;
}

/** 依 ISO/IEC 18004 四項規則評估 Mask 懲罰分數（分數越低越好） */
function computePenaltyScore(modules: readonly (readonly boolean[])[], size: number): number {
  let penalty = 0;
  let darkCount = 0;

  // 橫列（規則 1 & 3）與暗模組統計
  for (let r = 0; r < size; r += 1) {
    const row = modules[r];
    if (!row) {
      continue;
    }
    penalty += scoreLinePenalty(row);
    for (let c = 0; c < size; c += 1) {
      if (row[c]) {
        darkCount += 1;
      }
    }
  }

  // 直行（規則 1 & 3）
  const colBuffer = new Array<boolean>(size);
  for (let c = 0; c < size; c += 1) {
    for (let r = 0; r < size; r += 1) {
      colBuffer[r] = modules[r]?.[c] ?? false;
    }
    penalty += scoreLinePenalty(colBuffer);
  }

  // 規則 2：2×2 同色區塊
  for (let r = 0; r < size - 1; r += 1) {
    for (let c = 0; c < size - 1; c += 1) {
      const v = modules[r]?.[c];
      if (
        v === modules[r]?.[c + 1] &&
        v === modules[r + 1]?.[c] &&
        v === modules[r + 1]?.[c + 1]
      ) {
        penalty += 3;
      }
    }
  }

  // 規則 4：暗模組佔比偏離 50%
  const darkPercent = (darkCount * 100) / (size * size);
  const k = Math.floor(Math.abs(darkPercent - 50) / 5);
  penalty += k * 10;

  return penalty;
}

/** 建立指定文字的 ISO/IEC 18004 Level H QR Code 矩陣與功能圖案保護遮罩 */
export function createQrMatrix(text: string): QrMatrix {
  const bytes = new TextEncoder().encode(text);
  const spec = selectVersionSpec(bytes.length);
  const size = spec.version * 4 + 17;

  const dataCodewords = encodeDataCodewords(bytes, spec);
  const interleaved = buildInterleavedCodewords(dataCodewords, spec);

  const baseModules = createBooleanGrid(size);
  const protectedMask = createBooleanGrid(size);

  placeFunctionPatterns(baseModules, protectedMask, spec, size);
  placeDataBits(baseModules, protectedMask, interleaved, size);

  let bestModules: boolean[][] | null = null;
  let bestScore = Number.POSITIVE_INFINITY;

  for (let mask = 0; mask < 8; mask += 1) {
    const candidate = applyMask(baseModules, protectedMask, size, mask);
    const score = computePenaltyScore(candidate, size);
    if (score < bestScore) {
      bestScore = score;
      bestModules = candidate;
    }
  }

  return {
    version: spec.version,
    size,
    modules: bestModules ?? baseModules,
    protectedMask,
  };
}

let cachedCrewCardQr: QrMatrix | null = null;

/** 取得船員證預設連結的快取 QR Code 矩陣（避免拖曳或輸入時重複計算 RS 碼） */
export function getCrewCardQrMatrix(): QrMatrix {
  if (!cachedCrewCardQr) {
    cachedCrewCardQr = createQrMatrix(CREW_CARD_QR_URL);
  }
  return cachedCrewCardQr;
}
