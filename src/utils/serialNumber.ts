/**
 * 產生 6 碼隨機船員編號（格式：NO.XXXXXX）
 * 範圍涵蓋 100000 ~ 999999，保留濃厚航海登船紀念感
 */
export function generateCrewSerial(): string {
  const randomDigits = Math.floor(100000 + Math.random() * 900000);
  return `NO.${String(randomDigits).padStart(6, '0')}`;
}

/**
 * 將日期格式化為船員證直向日期條格式（YYYY.MM.DD）
 */
export function formatBoardingDate(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}.${month}.${day}`;
}
