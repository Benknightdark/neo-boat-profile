import { getCurrentInstance, onUnmounted, ref, shallowRef } from 'vue';

export type CameraFacingMode = 'user' | 'environment';

/** 將瀏覽器相機權限錯誤轉譯為友善的繁體中文指引 */
function formatCameraError(error: unknown): string {
  if (error instanceof DOMException) {
    switch (error.name) {
      case 'NotAllowedError':
      case 'PermissionDeniedError':
        return '尚未取得相機權限，請於瀏覽器網址列允許相機存取，或改用下方裝置拍照／上傳圖片。';
      case 'NotFoundError':
      case 'DevicesNotFoundError':
        return '找不到可用的攝影機裝置，請改用上傳圖片功能選擇相片。';
      case 'NotReadableError':
      case 'TrackStartError':
        return '相機目前正被其他應用程式佔用中，請關閉後再試，或改用上傳圖片。';
      case 'OverconstrainedError':
        return '目前裝置不支援所選鏡頭方向，請嘗試切換或使用檔案上傳。';
      default:
        return `啟動相機時發生問題（${error.name}），建議改用裝置相機或相簿上傳。`;
    }
  }
  return '目前無法開啟相機，建議改用裝置原生相機或直接上傳照片。';
}

/**
 * 瀏覽器即時鏡頭控制與正方形頭像擷取 Composable
 */
export function useCamera() {
  const isStarting = ref(false);
  const isActive = ref(false);
  const facingMode = ref<CameraFacingMode>('user');
  const isMirrored = ref(true);
  const errorMessage = ref<string | null>(null);
  const stream = shallowRef<MediaStream | null>(null);

  /** 關閉目前啟用中的攝影機串流並熄滅硬體指示燈 */
  function stopCamera() {
    if (stream.value) {
      for (const track of stream.value.getTracks()) {
        track.stop();
      }
      stream.value = null;
    }
    isActive.value = false;
  }

  /** 啟動鏡頭並將影像串流指派給指定的 video 元素 */
  async function startCamera(videoEl: HTMLVideoElement | null): Promise<boolean> {
    errorMessage.value = null;

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      typeof navigator.mediaDevices.getUserMedia !== 'function'
    ) {
      errorMessage.value =
        '目前的瀏覽器環境（或非 HTTPS 安全連線）不支援即時鏡頭預覽，請點擊下方按鈕以裝置拍照或上傳圖片。';
      return false;
    }

    stopCamera();
    isStarting.value = true;

    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: facingMode.value },
          width: { ideal: 1280 },
          height: { ideal: 1280 },
        },
        audio: false,
      });

      stream.value = mediaStream;
      if (videoEl) {
        videoEl.srcObject = mediaStream;
        await videoEl.play();
      }
      isActive.value = true;
      return true;
    } catch (error) {
      stopCamera();
      errorMessage.value = formatCameraError(error);
      return false;
    } finally {
      isStarting.value = false;
    }
  }

  /** 在前鏡頭與後鏡頭之間切換 */
  async function switchCamera(videoEl: HTMLVideoElement | null): Promise<boolean> {
    facingMode.value = facingMode.value === 'user' ? 'environment' : 'user';
    isMirrored.value = facingMode.value === 'user';
    return startCamera(videoEl);
  }

  function toggleMirror() {
    isMirrored.value = !isMirrored.value;
  }

  /** 從進行中的影像串流截取中央最大正方形並輸出高畫質 PNG Blob */
  function capturePhotoBlob(videoEl: HTMLVideoElement | null): Promise<Blob | null> {
    return new Promise((resolve) => {
      if (!videoEl || videoEl.videoWidth === 0 || videoEl.videoHeight === 0) {
        resolve(null);
        return;
      }

      const sourceSize = Math.min(videoEl.videoWidth, videoEl.videoHeight);
      const sourceX = (videoEl.videoWidth - sourceSize) / 2;
      const sourceY = (videoEl.videoHeight - sourceSize) / 2;
      const outputSize = Math.min(960, sourceSize);

      const canvas = document.createElement('canvas');
      canvas.width = outputSize;
      canvas.height = outputSize;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(null);
        return;
      }

      ctx.save();
      if (isMirrored.value) {
        ctx.translate(outputSize, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(
        videoEl,
        sourceX,
        sourceY,
        sourceSize,
        sourceSize,
        0,
        0,
        outputSize,
        outputSize,
      );
      ctx.restore();

      canvas.toBlob((blob) => resolve(blob), 'image/png', 1);
    });
  }

  if (getCurrentInstance()) {
    onUnmounted(() => {
      stopCamera();
    });
  }

  return {
    isStarting,
    isActive,
    facingMode,
    isMirrored,
    errorMessage,
    startCamera,
    switchCamera,
    toggleMirror,
    capturePhotoBlob,
    stopCamera,
  };
}
