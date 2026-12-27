import type { FleetConfig, FleetId, PhotoFilterOption } from '@/types/crew';

/** 五大艦隊設定清單（使用 as const satisfies 維持嚴格字面型別） */
export const FLEET_OPTIONS = [
  {
    id: 'south',
    label: '南部',
    fleetTitle: '南部艦隊',
    englishLabel: 'SOUTHERN FLEET',
    tagline: '黑潮啟航',
    accentColor: '#C97A5C',
    emblemType: 'lighthouse',
  },
  {
    id: 'yunjia',
    label: '雲嘉',
    fleetTitle: '雲嘉艦隊',
    englishLabel: 'YUNJIA FLEET',
    tagline: '破浪前行',
    accentColor: '#3D6E8C',
    emblemType: 'compass',
  },
  {
    id: 'central',
    label: '中部',
    fleetTitle: '中部艦隊',
    englishLabel: 'CENTRAL FLEET',
    tagline: '乘風築夢',
    accentColor: '#5A8C83',
    emblemType: 'sail',
  },
  {
    id: 'mengshou',
    label: '10-16歲',
    fleetTitle: '萌獸艦隊',
    englishLabel: 'MENGSHOU FLEET',
    tagline: '青春無畏',
    accentColor: '#B5823E',
    emblemType: 'paw',
  },
  {
    id: 'support',
    label: '其他區',
    fleetTitle: '支援艦隊',
    englishLabel: 'SUPPORT FLEET',
    tagline: '並肩護航',
    accentColor: '#6B5E8A',
    emblemType: 'lifebuoy',
  },
] as const satisfies readonly FleetConfig[];

/** 頭像文青海洋色調濾鏡選項 */
export const PHOTO_FILTER_OPTIONS = [
  {
    id: 'none',
    label: '原色自然',
    description: '保留真實自然光影',
  },
  {
    id: 'coastal',
    label: '海風清透',
    description: '微冷海藍清澈空氣感',
  },
  {
    id: 'film',
    label: '底片暖調',
    description: '溫暖日系銀鹽懷舊感',
  },
] as const satisfies readonly PhotoFilterOption[];

/** 依艦隊識別碼取得設定，確保永遠回傳有效艦隊 */
export function getFleetById(fleetId: FleetId): FleetConfig {
  const found = FLEET_OPTIONS.find((item) => item.id === fleetId);
  return found ?? FLEET_OPTIONS[0];
}
