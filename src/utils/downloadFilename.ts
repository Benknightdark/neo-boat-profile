import { getFleetById } from '@/constants/fleets';
import type { FleetId } from '@/types/crew';

/** 船員證未填寫名稱時的預設顯示與檔名用名稱 */
export const DEFAULT_CREW_NAME = '林海風';

/**
 * 依據所選艦隊與船員姓名產生標準化下載檔名（格式：艦隊-名稱.png）
 * 保留中文、英數字與空格，僅過濾作業系統不允許的檔案路徑特殊字元
 */
export function buildCrewCardFilename(fleetId: FleetId, rawName: string): string {
  const fleet = getFleetById(fleetId);
  const sanitized = rawName
    .replace(/[\\/:*?"<>|\r\n\t]+/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  const finalName = sanitized || DEFAULT_CREW_NAME;
  return `${fleet.fleetTitle}-${finalName}.png`;
}
