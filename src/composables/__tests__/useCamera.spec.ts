import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useCamera } from '@/composables/useCamera';

const originalMediaDevicesDescriptor = Object.getOwnPropertyDescriptor(
  navigator,
  'mediaDevices',
);

describe('useCamera Composable', () => {
  let getUserMediaMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    getUserMediaMock = vi.fn();
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: { getUserMedia: getUserMediaMock },
    });
  });

  afterEach(() => {
    if (originalMediaDevicesDescriptor) {
      Object.defineProperty(navigator, 'mediaDevices', originalMediaDevicesDescriptor);
    } else {
      Reflect.deleteProperty(navigator, 'mediaDevices');
    }
  });

  it('相機 API 不可用時回報替代提示', async () => {
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: undefined,
    });
    const camera = useCamera();

    await expect(camera.startCamera(null)).resolves.toBe(false);
    expect(camera.errorMessage.value).toContain('不支援即時鏡頭預覽');
    expect(getUserMediaMock).not.toHaveBeenCalled();
  });

  it('使用者拒絕相機權限時回報錯誤並清除啟動狀態', async () => {
    getUserMediaMock.mockRejectedValue(new DOMException('Denied', 'NotAllowedError'));
    const camera = useCamera();

    await expect(camera.startCamera(null)).resolves.toBe(false);
    expect(camera.errorMessage.value).toContain('尚未取得相機權限');
    expect(camera.isActive.value).toBe(false);
    expect(camera.isStarting.value).toBe(false);
  });

  it('啟動、切換與停止相機時套用鏡頭方向並釋放串流', async () => {
    const frontTrack = { stop: vi.fn() };
    const rearTrack = { stop: vi.fn() };
    const frontStream = { getTracks: () => [frontTrack] } as unknown as MediaStream;
    const rearStream = { getTracks: () => [rearTrack] } as unknown as MediaStream;
    getUserMediaMock.mockResolvedValueOnce(frontStream).mockResolvedValueOnce(rearStream);
    const camera = useCamera();

    await expect(camera.startCamera(null)).resolves.toBe(true);
    expect(camera.isActive.value).toBe(true);
    expect(camera.isMirrored.value).toBe(true);

    await expect(camera.switchCamera(null)).resolves.toBe(true);
    expect(getUserMediaMock).toHaveBeenLastCalledWith(
      expect.objectContaining({
        video: expect.objectContaining({ facingMode: { ideal: 'environment' } }),
        audio: false,
      }),
    );
    expect(frontTrack.stop).toHaveBeenCalledOnce();
    expect(camera.facingMode.value).toBe('environment');
    expect(camera.isMirrored.value).toBe(false);

    camera.stopCamera();
    expect(rearTrack.stop).toHaveBeenCalledOnce();
    expect(camera.isActive.value).toBe(false);
  });
});
