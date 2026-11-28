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

  it('點擊三大地區艦隊選項應正確切換南部、雲嘉、中部艦隊', async () => {
    const wrapper = mountPanel();

    await wrapper.get('[data-testid="fleet-option-yunjia"]').trigger('click');
    await wrapper.get('[data-testid="fleet-option-central"]').trigger('click');
    await wrapper.get('[data-testid="fleet-option-south"]').trigger('click');

    const fleetEvents = wrapper.emitted('update:fleetId');
    expect(fleetEvents).toEqual([['yunjia'], ['central'], ['south']]);
  });

  it('點擊拍照與下載按鈕應分別觸發對應事件', async () => {
    const wrapper = mountPanel();

    await wrapper.get('[data-testid="btn-open-camera"]').trigger('click');
    expect(wrapper.emitted('open-camera')).toHaveLength(1);

    await wrapper.get('[data-testid="btn-reroll-serial"]').trigger('click');
    expect(wrapper.emitted('reroll-serial')).toHaveLength(1);

    await wrapper.get('[data-testid="btn-download-card"]').trigger('click');
    expect(wrapper.emitted('download')).toHaveLength(1);
  });
});
