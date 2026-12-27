import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import CrewFormPanel from '@/components/CrewFormPanel.vue';
import type { FleetId, PhotoToneFilter } from '@/types/crew';

function mountPanel(overrides?: {
  name?: string;
  fleetId?: FleetId;
  zoom?: number;
  filter?: PhotoToneFilter;
}) {
  return mount(CrewFormPanel, {
    props: {
      name: overrides?.name ?? '',
      fleetId: overrides?.fleetId ?? 'south',
      zoom: overrides?.zoom ?? 1,
      filter: overrides?.filter ?? 'none',
      serialNumber: 'NO.261128',
      boardingDate: '2026.11.28',
      photoUrl: null,
      photoError: null,
      isPhotoLoading: false,
      canShare: false,
      isDownloading: false,
    },
  });
}

describe('CrewFormPanel 元件互動測試', () => {
  it('輸入船員姓名應即時觸發 update:name 事件', async () => {
    const wrapper = mountPanel();
    const nameInput = wrapper.get('[data-testid="input-crew-name"]');

    await nameInput.setValue('陳海風');
    const emitted = wrapper.emitted('update:name');
    expect(emitted).toBeTruthy();
    expect(emitted?.[0]).toEqual(['陳海風']);
  });

  it('點擊五大艦隊選項應正確顯示新艦隊標籤並切換全部艦隊', async () => {
    const wrapper = mountPanel();

    const mengshouBtn = wrapper.get('[data-testid="fleet-option-mengshou"]');
    expect(mengshouBtn.text()).toContain('10-16歲');
    expect(mengshouBtn.text()).toContain('萌獸艦隊');

    const supportBtn = wrapper.get('[data-testid="fleet-option-support"]');
    expect(supportBtn.text()).toContain('其他區');
    expect(supportBtn.text()).toContain('支援艦隊');

    await wrapper.get('[data-testid="fleet-option-yunjia"]').trigger('click');
    await wrapper.get('[data-testid="fleet-option-central"]').trigger('click');
    await mengshouBtn.trigger('click');
    await supportBtn.trigger('click');
    await wrapper.get('[data-testid="fleet-option-south"]').trigger('click');

    const fleetEvents = wrapper.emitted('update:fleetId');
    expect(fleetEvents).toEqual([['yunjia'], ['central'], ['mengshou'], ['support'], ['south']]);
  });

  it('應顯示顯眼的真實姓名警示說明，未填姓名或僅空白時停用下載並顯示引導', () => {
    const emptyWrapper = mountPanel({ name: '' });
    const alert = emptyWrapper.get('[data-testid="name-warning-alert"]');
    expect(alert.text()).toContain('一定要輸入正確的人名');
    expect(emptyWrapper.get('[data-testid="download-name-guard"]').exists()).toBe(true);
    expect(
      emptyWrapper.get('[data-testid="btn-download-card"]').attributes('disabled'),
    ).toBeDefined();

    const whitespaceWrapper = mountPanel({ name: '   ' });
    expect(
      whitespaceWrapper.get('[data-testid="btn-download-card"]').attributes('disabled'),
    ).toBeDefined();
    expect(whitespaceWrapper.get('[data-testid="download-name-guard"]').exists()).toBe(true);
  });

  it('點擊拍照與重抽編號應觸發事件；填寫正確姓名後才啟用下載按鈕', async () => {
    const wrapper = mountPanel({ name: '王小明' });

    expect(wrapper.find('[data-testid="download-name-guard"]').exists()).toBe(false);
    expect(wrapper.get('[data-testid="btn-download-card"]').attributes('disabled')).toBeUndefined();

    await wrapper.get('[data-testid="btn-open-camera"]').trigger('click');
    expect(wrapper.emitted('open-camera')).toHaveLength(1);

    await wrapper.get('[data-testid="btn-reroll-serial"]').trigger('click');
    expect(wrapper.emitted('reroll-serial')).toHaveLength(1);

    await wrapper.get('[data-testid="btn-download-card"]').trigger('click');
    expect(wrapper.emitted('download')).toHaveLength(1);
  });
});
