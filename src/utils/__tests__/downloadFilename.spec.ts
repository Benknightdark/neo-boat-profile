import { describe, expect, it } from 'vitest';
import { DEFAULT_CREW_NAME, buildCrewCardFilename } from '@/utils/downloadFilename';

describe('buildCrewCardFilename 下載檔名產生器', () => {
  it('應依五大艦隊與名稱輸出正確的「艦隊-名稱.png」格式', () => {
    expect(buildCrewCardFilename('south', '陳海風')).toBe('南部艦隊-陳海風.png');
    expect(buildCrewCardFilename('yunjia', '王小明')).toBe('雲嘉艦隊-王小明.png');
    expect(buildCrewCardFilename('central', 'Alex Lin')).toBe('中部艦隊-Alex Lin.png');
    expect(buildCrewCardFilename('mengshou', '林小獸')).toBe('萌獸艦隊-林小獸.png');
    expect(buildCrewCardFilename('support', '陳夥伴')).toBe('支援艦隊-陳夥伴.png');
  });

  it('當名稱為空白或僅含非法字元時應自動回退預設名稱', () => {
    expect(buildCrewCardFilename('south', '')).toBe(`南部艦隊-${DEFAULT_CREW_NAME}.png`);
    expect(buildCrewCardFilename('yunjia', '   ')).toBe(`雲嘉艦隊-${DEFAULT_CREW_NAME}.png`);
    expect(buildCrewCardFilename('central', '///:**?')).toBe(
      `中部艦隊-${DEFAULT_CREW_NAME}.png`,
    );
  });

  it('應過濾檔名中的非法路徑字元並保留合法文字與空白', () => {
    expect(buildCrewCardFilename('south', '  林/小:船*  ')).toBe('南部艦隊-林小船.png');
    expect(buildCrewCardFilename('central', 'Ocean   Crew')).toBe('中部艦隊-Ocean Crew.png');
  });
});
