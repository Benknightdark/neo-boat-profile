import { describe, expect, it } from 'vitest';
import { formatBoardingDate, generateCrewSerial } from '@/utils/serialNumber';

describe('serialNumber 工具函式', () => {
  it('generateCrewSerial 應產生 NO. 開頭加 6 碼數字的編號', () => {
    for (let i = 0; i < 20; i += 1) {
      const serial = generateCrewSerial();
      expect(serial).toMatch(/^NO\.\d{6}$/);
      const numericPart = Number(serial.slice(3));
      expect(numericPart).toBeGreaterThanOrEqual(100000);
      expect(numericPart).toBeLessThanOrEqual(999999);
    }
  });

  it('formatBoardingDate 應正確補零並格式化為 YYYY.MM.DD', () => {
    const sampleDate = new Date(2026, 0, 5); // 2026 年 1 月 5 日
    expect(formatBoardingDate(sampleDate)).toBe('2026.01.05');

    const doubleDigitDate = new Date(2026, 10, 28); // 2026 年 11 月 28 日
    expect(formatBoardingDate(doubleDigitDate)).toBe('2026.11.28');
  });
});
