import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  MAX_PHOTO_ZOOM,
  MIN_PHOTO_ZOOM,
  clampOffset,
  clampZoom,
  useCrewCardState,
} from '@/composables/useCrewCardState';

describe('useCrewCardState Composable', () => {
  const originalImage = globalThis.Image;
  const originalCreateObjectURL = URL.createObjectURL;
  const originalRevokeObjectURL = URL.revokeObjectURL;

  let objectUrlSeq = 0;
  let revokeMock = vi.fn();

  beforeEach(() => {
    objectUrlSeq = 0;
    revokeMock = vi.fn();
    URL.createObjectURL = vi.fn(() => {
      objectUrlSeq += 1;
      return `blob:mock-photo-${objectUrlSeq}`;
    });
    URL.revokeObjectURL = revokeMock;

    // 模擬瀏覽器非同步解碼圖片成功
    class MockImage {
      naturalWidth = 800;
      naturalHeight = 800;
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      set src(_value: string) {
        queueMicrotask(() => {
          this.onload?.();
        });
      }
    }
    globalThis.Image = MockImage as unknown as typeof Image;
  });

  afterEach(() => {
    globalThis.Image = originalImage;
    URL.createObjectURL = originalCreateObjectURL;
    URL.revokeObjectURL = originalRevokeObjectURL;
  });

  it('應具備正確的初始預設值', () => {
    const state = useCrewCardState();
    expect(state.name.value).toBe('');
    expect(state.fleetId.value).toBe('south');
    expect(state.serialNumber.value).toMatch(/^NO\.\d{6}$/);
    expect(state.boardingDate.value).toBe('2027.03.14');
    expect(state.zoom.value).toBe(1);
    expect(state.offsetX.value).toBe(0);
    expect(state.offsetY.value).toBe(0);
    expect(state.filter.value).toBe('none');
  });

  it('應正確限制縮放與位移邊界值', () => {
    expect(clampZoom(0.2)).toBe(MIN_PHOTO_ZOOM);
    expect(clampZoom(4.8)).toBe(MAX_PHOTO_ZOOM);
    expect(clampZoom(Number.NaN)).toBe(MIN_PHOTO_ZOOM);

    expect(clampOffset(-2.5)).toBe(-1);
    expect(clampOffset(3.2)).toBe(1);
    expect(clampOffset(Number.NaN)).toBe(0);

    const state = useCrewCardState();
    state.updateZoom(3.5);
    expect(state.zoom.value).toBe(MAX_PHOTO_ZOOM);

    state.nudgeOffset(0.7, -0.4);
    state.nudgeOffset(0.8, -0.9);
    expect(state.offsetX.value).toBe(1);
    expect(state.offsetY.value).toBe(-1);
  });

  it('替換或清除照片時應自動釋放先前的 ObjectURL', async () => {
    const state = useCrewCardState();
    const firstBlob = new Blob(['photo-1'], { type: 'image/png' });
    const secondBlob = new Blob(['photo-2'], { type: 'image/jpeg' });

    const firstResult = await state.setPhotoFromBlob(firstBlob);
    expect(firstResult).toBe(true);
    expect(state.photoUrl.value).toBe('blob:mock-photo-1');
    expect(state.photoImage.value).not.toBeNull();

    const secondResult = await state.setPhotoFromBlob(secondBlob);
    expect(secondResult).toBe(true);
    expect(state.photoUrl.value).toBe('blob:mock-photo-2');
    expect(revokeMock).toHaveBeenCalledWith('blob:mock-photo-1');

    state.clearPhoto();
    expect(state.photoUrl.value).toBeNull();
    expect(state.photoImage.value).toBeNull();
    expect(revokeMock).toHaveBeenCalledWith('blob:mock-photo-2');
  });

  it('應拒絕非圖片格式檔案並顯示錯誤訊息', async () => {
    const state = useCrewCardState();
    const textBlob = new Blob(['hello'], { type: 'text/plain' });

    const ok = await state.setPhotoFromBlob(textBlob);
    expect(ok).toBe(false);
    expect(state.photoError.value).toContain('圖片格式');
    expect(URL.createObjectURL).not.toHaveBeenCalled();
  });

  it('應拒絕超過 20 MB 的照片且不建立 ObjectURL', async () => {
    const state = useCrewCardState();
    const oversizedBlob = new Blob(['photo'], { type: 'image/png' });
    Object.defineProperty(oversizedBlob, 'size', { value: 20 * 1024 * 1024 + 1 });

    const ok = await state.setPhotoFromBlob(oversizedBlob);
    expect(ok).toBe(false);
    expect(state.photoError.value).toContain('20MB');
    expect(URL.createObjectURL).not.toHaveBeenCalled();
  });

  it('重抽編號與全部重設應正確更新狀態', async () => {
    const state = useCrewCardState();
    const originalSerial = state.serialNumber.value;
    state.name.value = '許浪花';
    state.fleetId.value = 'yunjia';
    state.setFilter('coastal');
    state.rerollSerial();

    expect(state.serialNumber.value).toMatch(/^NO\.\d{6}$/);
    expect(state.serialNumber.value).not.toBe(originalSerial);

    state.resetAll();
    expect(state.name.value).toBe('');
    expect(state.fleetId.value).toBe('south');
    expect(state.boardingDate.value).toBe('2027.03.14');
    expect(state.filter.value).toBe('none');
  });
});
