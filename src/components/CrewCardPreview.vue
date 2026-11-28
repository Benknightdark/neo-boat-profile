<template>
  <section class="preview-column" aria-label="船員證即時預覽">
    <div class="preview-header">
      <div class="preview-badge">
        <Compass :size="15" />
        <span>LIVE PREVIEW · 1080 × 1920</span>
      </div>
      <span v-if="props.photoImage" class="drag-hint">
        <Move :size="14" />
        <span>可拖曳圓窗照片微調構圖</span>
      </span>
    </div>

    <div class="card-stage-frame">
      <div class="card-canvas-shell">
        <canvas
          ref="previewCanvas"
          :width="CARD_WIDTH"
          :height="CARD_HEIGHT"
          class="crew-card-canvas"
          aria-label="Forever Young 夢想啟航船員證即時預覽畫布"
        ></canvas>

        <!-- 僅覆蓋於船艙圓窗內部的透氣觸控／滑鼠拖曳熱區，確保手機捲動不卡頓 -->
        <div
          v-if="props.photoImage"
          class="porthole-drag-hotspot"
          :class="{ 'is-dragging': isDragging }"
          role="application"
          aria-label="拖曳調整圓窗內頭像位置"
          @pointerdown="handlePointerDown"
          @pointermove="handlePointerMove"
          @pointerup="handlePointerUp"
          @pointercancel="handlePointerUp"
        ></div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { Compass, Move } from 'lucide-vue-next';
import { onMounted, onUnmounted, ref, useTemplateRef, watch } from 'vue';
import type { CrewCardData } from '@/types/crew';
import {
  CARD_HEIGHT,
  CARD_WIDTH,
  exportCrewCardBlob,
  renderCrewCardToCanvas,
} from '@/utils/crewCardRenderer';

const props = defineProps<{
  cardData: CrewCardData;
  photoImage: HTMLImageElement | null;
}>();

const emit = defineEmits<{
  (e: 'nudge-offset', deltaX: number, deltaY: number): void;
}>();

const canvasEl = useTemplateRef<HTMLCanvasElement>('previewCanvas');

const isDragging = ref(false);
let activePointerId: number | null = null;
let lastClientX = 0;
let lastClientY = 0;
let rafId: number | null = null;

function drawNow() {
  if (!canvasEl.value) {
    return;
  }
  renderCrewCardToCanvas(canvasEl.value, props.cardData, props.photoImage);
}

function scheduleRender() {
  if (rafId !== null) {
    cancelAnimationFrame(rafId);
  }
  rafId = requestAnimationFrame(() => {
    rafId = null;
    drawNow();
  });
}

watch(
  () => [props.cardData, props.photoImage],
  () => {
    scheduleRender();
  },
  { deep: true },
);

onMounted(() => {
  drawNow();
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    void document.fonts.ready.then(() => {
      scheduleRender();
    });
  }
});

onUnmounted(() => {
  if (rafId !== null) {
    cancelAnimationFrame(rafId);
  }
});

function handlePointerDown(event: PointerEvent) {
  const target = event.currentTarget as HTMLElement | null;
  if (!target) {
    return;
  }
  activePointerId = event.pointerId;
  lastClientX = event.clientX;
  lastClientY = event.clientY;
  isDragging.value = true;
  target.setPointerCapture(event.pointerId);
}

function handlePointerMove(event: PointerEvent) {
  if (!isDragging.value || activePointerId !== event.pointerId) {
    return;
  }
  const rect = canvasEl.value?.getBoundingClientRect();
  const scaleBase = rect && rect.width > 0 ? rect.width * 0.34 : 180;

  const dx = (event.clientX - lastClientX) / scaleBase;
  const dy = (event.clientY - lastClientY) / scaleBase;
  lastClientX = event.clientX;
  lastClientY = event.clientY;

  emit('nudge-offset', dx, dy);
}

function handlePointerUp(event: PointerEvent) {
  if (activePointerId !== event.pointerId) {
    return;
  }
  const target = event.currentTarget as HTMLElement | null;
  if (target?.hasPointerCapture(event.pointerId)) {
    target.releasePointerCapture(event.pointerId);
  }
  isDragging.value = false;
  activePointerId = null;
}

/** 確保字型就緒並重新繪製後，輸出 1080 × 1920 高畫質 PNG Blob */
async function exportPngBlob(): Promise<Blob> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    await document.fonts.ready;
  }
  drawNow();
  if (!canvasEl.value) {
    throw new Error('找不到預覽畫布，無法產生圖片。');
  }
  return exportCrewCardBlob(canvasEl.value);
}

defineExpose({
  exportPngBlob,
});
</script>

<style scoped>
.preview-column {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.85rem;
}

.preview-header {
  width: min(410px, 100%);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.65rem;
  flex-wrap: wrap;
}

.preview-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-family: var(--font-mono);
  font-size: 0.74rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  color: var(--color-ocean-mid);
}

.drag-hint {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.2rem 0.65rem;
  border-radius: var(--radius-pill);
  background-color: var(--color-paper-warm);
  border: 1px solid var(--color-border-soft);
  font-size: 0.76rem;
  color: var(--color-ink-navy);
}

.card-stage-frame {
  width: min(410px, 100%);
  padding: 0.75rem;
  border-radius: 26px;
  background-color: var(--color-paper-card);
  border: 1.5px solid var(--color-border-soft);
  box-shadow: var(--shadow-card);
}

.card-canvas-shell {
  position: relative;
  width: 100%;
  aspect-ratio: 9 / 16;
  border-radius: 18px;
  overflow: hidden;
  border: 1.5px solid var(--color-ink-navy);
  background-color: var(--color-paper);
}

.crew-card-canvas {
  width: 100%;
  height: 100%;
  display: block;
}

.porthole-drag-hotspot {
  position: absolute;
  left: 50%;
  top: 33.75%;
  width: 39.5%;
  aspect-ratio: 1;
  transform: translate(-50%, -50%);
  border-radius: 50%;
  cursor: grab;
  touch-action: none;
}

.porthole-drag-hotspot.is-dragging {
  cursor: grabbing;
}

@media (min-width: 960px) {
  .preview-column {
    position: sticky;
    top: 1.5rem;
  }
}
</style>
