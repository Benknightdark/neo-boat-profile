/** 艦隊識別碼（對應南部、雲嘉、中部、萌獸與支援五大艦隊） */
export type FleetId = 'south' | 'yunjia' | 'central' | 'mengshou' | 'support';

/** 艦隊專屬航海徽章圖示類型 */
export type FleetEmblemType = 'lighthouse' | 'compass' | 'sail' | 'paw' | 'lifebuoy';

/** 頭像文青色調濾鏡 */
export type PhotoToneFilter = 'none' | 'coastal' | 'film';

/** 艦隊完整設定模型 */
export interface FleetConfig {
  readonly id: FleetId;
  readonly label: string;
  readonly fleetTitle: string;
  readonly englishLabel: string;
  readonly tagline: string;
  readonly accentColor: string;
  readonly emblemType: FleetEmblemType;
}

/** 濾鏡選項定義 */
export interface PhotoFilterOption {
  readonly id: PhotoToneFilter;
  readonly label: string;
  readonly description: string;
}

/** 圓窗頭像構圖與濾鏡參數 */
export interface PhotoFraming {
  zoom: number;
  offsetX: number;
  offsetY: number;
  filter: PhotoToneFilter;
}

/** 船員證完整資料狀態 */
export interface CrewCardData {
  name: string;
  fleetId: FleetId;
  serialNumber: string;
  boardingDate: string;
  photoUrl: string | null;
  framing: PhotoFraming;
}
