<template>
  <main id="crew-studio" class="crew-studio-section">
    <div class="studio-container">
      <div class="studio-intro">
        <span class="studio-eyebrow">CREW REGISTRATION</span>
        <h2 class="studio-heading">製作你的 Forever Young 船員證</h2>
      </div>

      <div class="studio-grid">
        <CrewFormPanel
          v-model:name="name"
          v-model:fleet-id="fleetId"
          v-model:zoom="zoom"
          v-model:filter="filter"
          :serial-number="serialNumber"
          :boarding-date="boardingDate"
          :photo-url="photoUrl"
          :photo-error="photoError"
          :is-photo-loading="isPhotoLoading"
          :can-share="canNativeShare"
          :is-downloading="isDownloading"
          @open-camera="isCameraOpen = true"
          @select-file="handleSelectFile"
          @clear-photo="clearPhoto"
          @reset-framing="resetFraming"
          @reroll-serial="rerollSerial"
          @download="handleDownloadCard"
          @share="handleShareCard"
          @reset-all="handleResetAll"
        />

        <CrewCardPreview
          ref="cardPreview"
          :card-data="cardSnapshot"
          :photo-image="photoImage"
          @nudge-offset="nudgeOffset"
        />
      </div>
    </div>

    <PhotoCaptureModal
      :open="isCameraOpen"
      @close="isCameraOpen = false"
      @capture="handleCapturedBlob"
    />

    <!-- 溫和狀態通知 Toast -->
    <Transition name="toast-fade">
      <div v-if="toastMessage" class="studio-toast" role="status" aria-live="polite">
        <Sparkles :size="16" />
        <span>{{ toastMessage }}</span>
      </div>
    </Transition>
  </main>
</template>

<script setup lang="ts">
import { Sparkles } from 'lucide-vue-next';
import { computed, onUnmounted, ref, useTemplateRef } from 'vue';
import CrewCardPreview from '@/components/CrewCardPreview.vue';
import CrewFormPanel from '@/components/CrewFormPanel.vue';
import PhotoCaptureModal from '@/components/PhotoCaptureModal.vue';
import { useCrewCardState } from '@/composables/useCrewCardState';
import { buildCrewCardFilename } from '@/utils/downloadFilename';

const {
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
  nudgeOffset,
  resetFraming,
  clearPhoto,
  rerollSerial,
  resetAll,
} = useCrewCardState();

const previewComponent = useTemplateRef<InstanceType<typeof CrewCardPreview>>('cardPreview');

const isCameraOpen = ref(false);
const isDownloading = ref(false);
const toastMessage = ref<string | null>(null);
let toastTimer: ReturnType<typeof setTimeout> | null = null;

// 組裝唯讀計算快照傳遞給即時預覽畫布
const cardSnapshot = computed(() => ({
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
}));

const canNativeShare = computed(() => {
  return typeof navigator !== 'undefined' && typeof navigator.share === 'function';
});

function showToast(message: string) {
  if (toastTimer) {
    clearTimeout(toastTimer);
  }
  toastMessage.value = message;
  toastTimer = setTimeout(() => {
    toastMessage.value = null;
  }, 3200);
}

onUnmounted(() => {
  if (toastTimer) {
    clearTimeout(toastTimer);
  }
});

async function handleSelectFile(file: File) {
  const ok = await setPhotoFromBlob(file);
  if (ok) {
    showToast('已融合為專屬 QR 頭像，可拖曳微調構圖');
  }
}

async function handleCapturedBlob(blob: Blob) {
  const ok = await setPhotoFromBlob(blob);
  if (ok) {
    showToast('已套用剛拍下的船員頭像！');
  }
}

async function handleDownloadCard() {
  if (!name.value.trim()) {
    showToast('請先輸入正確的人名，再下載船員證');
    return;
  }
  if (!previewComponent.value || isDownloading.value) {
    return;
  }
  isDownloading.value = true;
  try {
    const blob = await previewComponent.value.exportPngBlob();
    const downloadUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = buildCrewCardFilename(fleetId.value, name.value);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
    showToast('船員證已下載！歡迎登船 Forever Young 夢想啟航');
  } catch (error) {
    showToast(error instanceof Error ? error.message : '下載失敗，請稍後再試');
  } finally {
    isDownloading.value = false;
  }
}

async function handleShareCard() {
  if (!name.value.trim()) {
    showToast('請先輸入正確的人名，再下載船員證');
    return;
  }
  if (!previewComponent.value || isDownloading.value) {
    return;
  }
  isDownloading.value = true;
  try {
    const blob = await previewComponent.value.exportPngBlob();
    const file = new File([blob], buildCrewCardFilename(fleetId.value, name.value), {
      type: 'image/png',
    });

    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({
        title: 'Forever Young 夢想啟航｜我的專屬船員證',
        text: '我已登上 Forever Young 夢想啟航艦隊，一起乘風破浪吧！',
        files: [file],
      });
      showToast('已開啟系統分享面板');
    } else {
      await handleDownloadCard();
    }
  } catch (error) {
    // 忽略使用者主動取消系統分享面板的 AbortError
    if (error instanceof DOMException && error.name === 'AbortError') {
      return;
    }
    showToast('目前裝置不支援直接分享檔案，已為您改用下載模式');
  } finally {
    isDownloading.value = false;
  }
}

function handleResetAll() {
  resetAll();
  showToast('已重設船員資料');
}
</script>

<style scoped>
.crew-studio-section {
  padding: 2.75rem 1.25rem 3.5rem;
}

.studio-container {
  max-width: var(--container-max);
  margin: 0 auto;
}

.studio-intro {
  text-align: center;
  max-width: 640px;
  margin: 0 auto 2.25rem;
}

.studio-eyebrow {
  display: inline-block;
  font-family: var(--font-mono);
  font-size: 0.76rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  color: var(--color-sunset-coral-dark);
  margin-bottom: 0.35rem;
}

.studio-heading {
  font-family: var(--font-serif);
  font-size: clamp(1.55rem, 3.4vw, 2.15rem);
  font-weight: 900;
  color: var(--color-ink-navy);
  margin-bottom: 0.55rem;
}

.studio-lead {
  font-size: 0.95rem;
  color: var(--color-ink-muted);
}

.studio-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
  gap: 2.25rem;
  align-items: start;
}

.studio-toast {
  position: fixed;
  left: 50%;
  bottom: 1.5rem;
  transform: translateX(-50%);
  z-index: 70;
  width: max-content;
  max-width: calc(100vw - 2rem);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.72rem 1.25rem;
  border-radius: var(--radius-pill);
  background-color: var(--color-ink-navy);
  color: var(--color-paper);
  font-size: 0.86rem;
  font-weight: 700;
  text-align: center;
  box-shadow: var(--shadow-card);
  border: 1px solid rgba(199, 162, 107, 0.55);
}

.toast-fade-enter-active,
.toast-fade-leave-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}

.toast-fade-enter-from,
.toast-fade-leave-to {
  opacity: 0;
  transform: translate(-50%, 10px);
}

@media (max-width: 959px) {
  .studio-grid {
    grid-template-columns: 1fr;
    gap: 2rem;
  }
}
</style>
