import { flushPromises, mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import TheHeroOcean from '@/components/TheHeroOcean.vue';
import * as mapQrRenderer from '@/utils/mapQrRenderer';

describe('TheHeroOcean 主視覺按鈕與登島地圖 QR Code 下載', () => {
  const originalCreateObjectURL = URL.createObjectURL;
  const originalRevokeObjectURL = URL.revokeObjectURL;

  beforeEach(() => {
    vi.useFakeTimers();
    URL.createObjectURL = vi.fn(() => 'blob:mock-map-qr');
    URL.revokeObjectURL = vi.fn();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    URL.createObjectURL = originalCreateObjectURL;
    URL.revokeObjectURL = originalRevokeObjectURL;
  });

  it('應移除艦隊列表文字，並在打造我的船員證右側顯示具吸睛動畫的下載登島地圖QR Code按鈕', () => {
    const wrapper = mount(TheHeroOcean);
    expect(wrapper.find('.hero-fleet-badges').exists()).toBe(false);
    expect(wrapper.text()).not.toContain('南部艦隊 · 雲嘉艦隊');

    const ctaRow = wrapper.get('.hero-cta-row');
    expect(ctaRow.find('.hero-cta').text()).toContain('打造我的船員證');
    const qrBtn = ctaRow.find('[data-testid="btn-download-map-qr"]');
    expect(qrBtn.text()).toBe('下載登島地圖QR Code');
    expect(qrBtn.classes()).toContain('fy-anim-qr-cta');
    expect(qrBtn.find('.cta-sheen').exists()).toBe(true);
  });

  it('點擊下載登島地圖QR Code按鈕應呼叫匯出工具、觸發下載並釋放 ObjectURL', async () => {
    const exportSpy = vi
      .spyOn(mapQrRenderer, 'exportMapQrBlob')
      .mockResolvedValue(new Blob(['png'], { type: 'image/png' }));
    const clickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => {});

    const wrapper = mount(TheHeroOcean);
    await wrapper.get('[data-testid="btn-download-map-qr"]').trigger('click');
    await flushPromises();

    expect(exportSpy).toHaveBeenCalledTimes(1);
    expect(URL.createObjectURL).toHaveBeenCalledTimes(1);
    expect(clickSpy).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(1000);
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:mock-map-qr');
  });

  it('匯出失敗時應顯示錯誤提示訊息', async () => {
    vi.spyOn(mapQrRenderer, 'exportMapQrBlob').mockRejectedValue(
      new Error('無法產生登島地圖 QR Code 圖片，請稍後再試。'),
    );

    const wrapper = mount(TheHeroOcean);
    await wrapper.get('[data-testid="btn-download-map-qr"]').trigger('click');
    await flushPromises();

    expect(wrapper.get('[role="alert"]').text()).toContain('無法產生登島地圖 QR Code');
  });
});
