import { getCurrentInstance, onUnmounted, ref, shallowRef } from 'vue';
import type { CrewCardData, FleetId, PhotoToneFilter } from '@/types/crew';
import { generateCrewSerial } from '@/utils/serialNumber';

export const MIN_PHOTO_ZOOM = 1;
export const MAX_PHOTO_ZOOM = 2.5;
const DEFAULT_BOARDING_DATE = '2027.03.14';
const MAX_UPLOAD_BYTES = 20 * 1024 * 1024;

/** 限制照片縮放倍率於安全範圍內 */
export function clampZoom(value: number): number {
  if (!Number.isFinite(value)) {
    return MIN_PHOTO_ZOOM;
  }
  return Math.min(MAX_PHOTO_ZOOM, Math.max(MIN_PHOTO_ZOOM, Number(value.toFixed(2))));
}

/** 限制照片水平／垂直位移比例於 [-1, 1] 範圍內 */
export function clampOffset(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }
  return Math.min(1, Math.max(-1, Number(value.toFixed(3))));
}

/** 透過 Image 物件載入對應的 ObjectURL，供 Canvas 2D 高畫質繪製 */
function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('圖片解碼失敗，請選擇其他圖片檔案。'));
    img.src = src;
  });
}

/**
 * 船員證核心響應式狀態與圖片構圖管理 Composable
 */
export function useCrewCardState() {
  const name = ref('');
  const fleetId = ref<FleetId>('south');
  const serialNumber = ref(generateCrewSerial());
  const boardingDate = ref(DEFAULT_BOARDING_DATE);
  const photoUrl = ref<string | null>(null);
  const photoImage = shallowRef<HTMLImageElement | null>(null);
  const photoError = ref<string | null>(null);
  const isPhotoLoading = ref(false);

  const zoom = ref(1);
  const offsetX = ref(0);
  const offsetY = ref(0);
  const filter = ref<PhotoToneFilter>('none');

  function revokeCurrentPhotoUrl() {
    if (photoUrl.value) {
      URL.revokeObjectURL(photoUrl.value);
      photoUrl.value = null;
    }
  }

  /** 從使用者拍照或上傳的 Blob 載入頭像並釋放前一張記憶體 */
  async function setPhotoFromBlob(blob: Blob): Promise<boolean> {
    photoError.value = null;

    if (blob.type && !blob.type.startsWith('image/')) {
      photoError.value = '請上傳圖片格式檔案（例如 JPG、PNG、WebP）。';
      return false;
    }

    if (blob.size > MAX_UPLOAD_BYTES) {
      photoError.value = '圖片檔案過大，請選擇 20MB 以內的相片。';
      return false;
    }

    isPhotoLoading.value = true;
    const nextUrl = URL.createObjectURL(blob);

    try {
      const loadedImg = await loadImageElement(nextUrl);
      revokeCurrentPhotoUrl();
      photoUrl.value = nextUrl;
      photoImage.value = loadedImg;
      resetFraming();
      return true;
    } catch (error) {
      URL.revokeObjectURL(nextUrl);
      photoError.value =
        error instanceof Error ? error.message : '圖片讀取失敗，請重新嘗試。';
      return false;
    } finally {
      isPhotoLoading.value = false;
    }
  }

  function updateZoom(nextZoom: number) {
    zoom.value = clampZoom(nextZoom);
  }

  function nudgeOffset(deltaX: number, deltaY: number) {
    offsetX.value = clampOffset(offsetX.value + deltaX);
    offsetY.value = clampOffset(offsetY.value + deltaY);
  }

  function setFilter(nextFilter: PhotoToneFilter) {
    filter.value = nextFilter;
  }

  function resetFraming() {
    zoom.value = 1;
    offsetX.value = 0;
    offsetY.value = 0;
  }

  function clearPhoto() {
    revokeCurrentPhotoUrl();
    photoImage.value = null;
    photoError.value = null;
    resetFraming();
    filter.value = 'none';
  }

  function rerollSerial() {
    let nextSerial = generateCrewSerial();
    if (nextSerial === serialNumber.value) {
      nextSerial = generateCrewSerial();
    }
    serialNumber.value = nextSerial;
  }

  function resetAll() {
    name.value = '';
    fleetId.value = 'south';
    serialNumber.value = generateCrewSerial();
    boardingDate.value = DEFAULT_BOARDING_DATE;
    clearPhoto();
  }

  function getCardSnapshot(): CrewCardData {
    return {
      name: name.value,
      fleetId: fleetId.value,
      serialNumber: serialNumber.value,
      boardingDate: boardingDate.value,
      photoUrl: photoUrl.value,
      framing: {
        zoom: zoom.value,
        offsetX: offsetX.value,
        offsetY: offsetY.value,
        filter: filter.value,
      },
    };
  }

  if (getCurrentInstance()) {
    onUnmounted(() => {
      revokeCurrentPhotoUrl();
    });
  }

  return {
    name,
    fleetId,
    serialNumber,
    boardingDate,
    photoUrl,
    photoImage,
    photoError,
    isPhotoLoading,
    zoom,
    offsetX,
    offsetY,
    filter,
    setPhotoFromBlob,
    updateZoom,
    nudgeOffset,
    setFilter,
    resetFraming,
    clearPhoto,
    rerollSerial,
    resetAll,
    getCardSnapshot,
  };
}
