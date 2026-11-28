<template>
  <Teleport to="body">
    <div
      v-if="props.open"
      class="camera-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="camera-modal-title"
      @click.self="handleClose"
    >
      <div class="camera-modal-panel">
        <header class="camera-modal-header">
          <div class="camera-modal-heading">
            <Camera :size="20" class="heading-icon" />
            <h2 id="camera-modal-title" class="camera-modal-title">拍攝船員頭像</h2>
          </div>
          <button
            type="button"
            class="modal-close-btn"
            aria-label="關閉拍照視窗"
            @click="handleClose"
          >
            <X :size="20" />
          </button>
        </header>

        <div class="camera-viewport-frame">
          <!-- 即時預覽畫面 -->
          <video
            v-show="!capturedPreviewUrl && !errorMessage"
            ref="videoElement"
            class="camera-video"
            :class="{ 'camera-video-mirrored': isMirrored }"
            autoplay
            playsinline
            muted
          ></video>

          <!-- 拍照定格預覽畫面 -->
          <img
            v-if="capturedPreviewUrl"
            :src="capturedPreviewUrl"
            alt="已拍攝的船員頭像預覽"
            class="camera-captured-img"
          />

          <!-- 船艙圓窗對準輔助圈 -->
          <div v-if="!errorMessage" class="porthole-guide-overlay" aria-hidden="true">
            <div class="porthole-guide-ring"></div>
            <span class="porthole-guide-hint">請將臉部對準船艙圓窗中央</span>
          </div>

          <!-- 啟動中提示 -->
          <div v-if="isStarting" class="camera-status-overlay">
            <p class="status-text">正在開啟航海攝影鏡頭…</p>
          </div>

          <!-- 無法使用即時鏡頭時的友善降級畫面 -->
          <div v-if="errorMessage && !capturedPreviewUrl" class="camera-error-box">
            <AlertCircle :size="32" class="error-icon" />
            <p class="error-message">{{ errorMessage }}</p>
            <div class="fallback-actions">
              <button
                type="button"
                class="btn-fallback-primary"
                @click="triggerNativeCapture"
              >
                <Smartphone :size="17" />
                <span>改用裝置相機／相簿</span>
              </button>
              <button
                type="button"
                class="btn-fallback-secondary"
                @click="handleRetryCamera"
              >
                <RefreshCw :size="16" />
                <span>重新嘗試鏡頭</span>
              </button>
            </div>
          </div>
        </div>

        <!-- 隱藏的行動端原生相機降級輸入框 -->
        <input
          ref="nativeFileInput"
          type="file"
          accept="image/*"
          capture="user"
          class="sr-only"
          @change="handleNativeFileChange"
        />

        <footer class="camera-modal-footer">
          <template v-if="!capturedPreviewUrl">
            <div class="camera-tool-group">
              <button
                type="button"
                class="btn-tool"
                :disabled="!isActive || isStarting"
                @click="handleSwitchCamera"
              >
                <SwitchCamera :size="17" />
                <span>切換鏡頭</span>
              </button>
              <button
                type="button"
                class="btn-tool"
                :disabled="!isActive || isStarting"
                @click="toggleMirror"
              >
                <FlipHorizontal2 :size="17" />
                <span>{{ isMirrored ? '已鏡像' : '未鏡像' }}</span>
              </button>
            </div>

            <button
              type="button"
              class="btn-shutter"
              :disabled="!isActive || isStarting"
              @click="handleSnap"
            >
              <Aperture :size="20" />
              <span>拍下頭像</span>
            </button>
          </template>

          <template v-else>
            <button type="button" class="btn-tool" @click="handleRetake">
              <RotateCcw :size="17" />
              <span>重新拍攝</span>
            </button>
            <button type="button" class="btn-confirm" @click="handleConfirmCapture">
              <Check :size="18" />
              <span>使用這張頭像</span>
            </button>
          </template>
        </footer>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import {
  AlertCircle,
  Aperture,
  Camera,
  Check,
  FlipHorizontal2,
  RefreshCw,
  RotateCcw,
  Smartphone,
  SwitchCamera,
  X,
} from 'lucide-vue-next';
import { nextTick, onUnmounted, ref, useTemplateRef, watch } from 'vue';
import { useCamera } from '@/composables/useCamera';

const props = defineProps<{
  open: boolean;
}>();

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'capture', blob: Blob): void;
}>();

const videoEl = useTemplateRef<HTMLVideoElement>('videoElement');
const nativeFileInputEl = useTemplateRef<HTMLInputElement>('nativeFileInput');

const capturedBlob = ref<Blob | null>(null);
const capturedPreviewUrl = ref<string | null>(null);

const {
  isStarting,
  isActive,
  isMirrored,
  errorMessage,
  startCamera,
  switchCamera,
  toggleMirror,
  capturePhotoBlob,
  stopCamera,
} = useCamera();

function clearCapturedPreview() {
  if (capturedPreviewUrl.value) {
    URL.revokeObjectURL(capturedPreviewUrl.value);
    capturedPreviewUrl.value = null;
  }
  capturedBlob.value = null;
}

function handleKeyDown(event: KeyboardEvent) {
  if (event.key === 'Escape' && props.open) {
    handleClose();
  }
}

watch(
  () => props.open,
  async (isOpen) => {
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      clearCapturedPreview();
      await nextTick();
      await startCamera(videoEl.value);
    } else {
      window.removeEventListener('keydown', handleKeyDown);
      stopCamera();
      clearCapturedPreview();
    }
  },
);

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyDown);
  stopCamera();
  clearCapturedPreview();
});

function handleClose() {
  stopCamera();
  clearCapturedPreview();
  emit('close');
}

async function handleSwitchCamera() {
  await switchCamera(videoEl.value);
}

async function handleRetryCamera() {
  await startCamera(videoEl.value);
}

async function handleSnap() {
  const blob = await capturePhotoBlob(videoEl.value);
  if (!blob) {
    return;
  }
  clearCapturedPreview();
  capturedBlob.value = blob;
  capturedPreviewUrl.value = URL.createObjectURL(blob);
  stopCamera();
}

async function handleRetake() {
  clearCapturedPreview();
  await nextTick();
  await startCamera(videoEl.value);
}

function handleConfirmCapture() {
  if (!capturedBlob.value) {
    return;
  }
  const result = capturedBlob.value;
  clearCapturedPreview();
  emit('capture', result);
  emit('close');
}

function triggerNativeCapture() {
  nativeFileInputEl.value?.click();
}

function handleNativeFileChange(event: Event) {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  if (!file) {
    return;
  }
  emit('capture', file);
  target.value = '';
  handleClose();
}
</script>

<style scoped>
.camera-modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 60;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  background-color: rgba(18, 41, 58, 0.72);
  backdrop-filter: blur(6px);
}

.camera-modal-panel {
  width: min(480px, 100%);
  border-radius: var(--radius-lg);
  background-color: var(--color-paper-card);
  border: 2px solid var(--color-ink-navy);
  box-shadow: var(--shadow-card);
  overflow: hidden;
}

.camera-modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.95rem 1.2rem;
  background-color: var(--color-paper-warm);
  border-bottom: 1px solid var(--color-border-soft);
}

.camera-modal-heading {
  display: flex;
  align-items: center;
  gap: 0.55rem;
}

.heading-icon {
  color: var(--color-sunset-coral-dark);
}

.camera-modal-title {
  font-family: var(--font-serif);
  font-size: 1.1rem;
  font-weight: 700;
  color: var(--color-ink-navy);
}

.modal-close-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: 1px solid var(--color-border-strong);
  background-color: var(--color-paper-card);
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.modal-close-btn:hover {
  background-color: var(--color-ocean-pale);
}

.camera-viewport-frame {
  position: relative;
  width: 100%;
  aspect-ratio: 1;
  background-color: var(--color-ink-deep);
  overflow: hidden;
}

.camera-video,
.camera-captured-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.camera-video-mirrored {
  transform: scaleX(-1);
}

.porthole-guide-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  pointer-events: none;
}

.porthole-guide-ring {
  width: 72%;
  aspect-ratio: 1;
  border-radius: 50%;
  border: 2.5px dashed rgba(246, 242, 233, 0.85);
  box-shadow: 0 0 0 999px rgba(18, 41, 58, 0.36);
}

.porthole-guide-hint {
  position: absolute;
  bottom: 0.85rem;
  padding: 0.25rem 0.8rem;
  border-radius: var(--radius-pill);
  background-color: rgba(18, 41, 58, 0.72);
  color: var(--color-paper);
  font-size: 0.8rem;
  letter-spacing: 0.04em;
}

.camera-status-overlay,
.camera-error-box {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.9rem;
  padding: 1.5rem;
  text-align: center;
  background-color: rgba(246, 242, 233, 0.96);
  color: var(--color-ink-navy);
}

.status-text {
  font-weight: 700;
}

.error-icon {
  color: var(--color-sunset-coral-dark);
}

.error-message {
  font-size: 0.92rem;
  line-height: 1.6;
  max-width: 340px;
}

.fallback-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.6rem;
}

.btn-fallback-primary,
.btn-fallback-secondary {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.6rem 1rem;
  border-radius: var(--radius-pill);
  font-size: 0.88rem;
  font-weight: 700;
  cursor: pointer;
}

.btn-fallback-primary {
  background-color: var(--color-ink-navy);
  color: var(--color-paper-card);
  border: none;
}

.btn-fallback-secondary {
  background-color: transparent;
  color: var(--color-ink-navy);
  border: 1.5px solid var(--color-border-strong);
}

.camera-modal-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 1rem 1.2rem;
  background-color: var(--color-paper-warm);
  border-top: 1px solid var(--color-border-soft);
}

.camera-tool-group {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.btn-tool {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.55rem 0.9rem;
  border-radius: var(--radius-pill);
  border: 1.5px solid var(--color-border-strong);
  background-color: var(--color-paper-card);
  font-size: 0.85rem;
  font-weight: 500;
  cursor: pointer;
}

.btn-tool:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.btn-shutter,
.btn-confirm {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.68rem 1.35rem;
  border-radius: var(--radius-pill);
  border: none;
  background-color: var(--color-sunset-coral-dark);
  color: var(--color-paper-card);
  font-weight: 700;
  cursor: pointer;
  transition: transform 0.18s ease, background-color 0.18s ease;
}

.btn-confirm {
  background-color: var(--color-ink-navy);
}

.btn-shutter:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

@media (max-width: 480px) {
  .camera-modal-footer {
    flex-direction: column;
    align-items: stretch;
  }

  .camera-tool-group {
    justify-content: space-between;
  }

  .btn-shutter,
  .btn-confirm {
    justify-content: center;
  }
}
</style>
