<template>
  <section class="form-panel" aria-label="船員證資料設定表單">
    <!-- 步驟 01：拍照或上傳船員頭像 -->
    <div class="form-card">
      <div class="step-header">
        <span class="step-badge">01</span>
        <div class="step-title-group">
          <h2 class="step-title">登錄船員頭像</h2>
          <p class="step-desc">即時拍照或從相簿上傳，照片會放大並融合成可掃描的專屬 QR Code 頭像（導向 neo-map.vercel.app）</p>
        </div>
      </div>

      <div class="photo-action-grid">
        <button
          type="button"
          class="btn-photo-camera"
          data-testid="btn-open-camera"
          @click="emit('open-camera')"
        >
          <Camera :size="19" />
          <span>開啟相機拍照</span>
        </button>

        <button
          type="button"
          class="btn-photo-upload"
          data-testid="btn-upload-photo"
          @click="triggerFilePicker"
        >
          <ImagePlus :size="19" />
          <span>上傳圖片檔案</span>
        </button>
      </div>

      <!-- 隱藏檔案輸入框與拖放上傳區 -->
      <input
        ref="fileInput"
        type="file"
        accept="image/*"
        class="sr-only"
        @change="handleFileInputChange"
      />

      <div
        class="dropzone"
        :class="{ 'dropzone-active': isDraggingFile, 'dropzone-has-photo': !!props.photoUrl }"
        @dragenter.prevent="isDraggingFile = true"
        @dragover.prevent="isDraggingFile = true"
        @dragleave.prevent="isDraggingFile = false"
        @drop.prevent="handleFileDrop"
      >
        <template v-if="props.isPhotoLoading">
          <p class="dropzone-status">正在處理頭像照片…</p>
        </template>

        <template v-else-if="props.photoUrl">
          <div class="uploaded-summary">
            <img :src="props.photoUrl" alt="已選取頭像縮圖" class="uploaded-thumb" />
            <div class="uploaded-meta">
              <span class="uploaded-label">頭像已融合為專屬 QR Code</span>
              <span class="uploaded-tip">可直接拖曳右側 QR 頭像微調位置</span>
            </div>
            <button
              type="button"
              class="btn-remove-photo"
              aria-label="移除目前頭像"
              @click="emit('clear-photo')"
            >
              <Trash2 :size="16" />
              <span>移除</span>
            </button>
          </div>

          <!-- 縮放滑桿與文青濾鏡調整 -->
          <div class="framing-controls">
            <div class="slider-row">
              <label for="photo-zoom-slider" class="control-label">
                <span>頭像縮放</span>
                <span class="zoom-value">{{ zoom.toFixed(2) }}×</span>
              </label>
              <div class="slider-wrap">
                <input
                  id="photo-zoom-slider"
                  v-model.number="zoom"
                  type="range"
                  min="1"
                  max="2.5"
                  step="0.05"
                  class="zoom-slider"
                />
                <button
                  type="button"
                  class="btn-reset-framing"
                  title="重設縮放與位移"
                  @click="emit('reset-framing')"
                >
                  <RotateCcw :size="14" />
                  <span>置中</span>
                </button>
              </div>
            </div>

            <div class="filter-row">
              <span class="control-label">海風色調濾鏡</span>
              <div class="filter-pills" role="group" aria-label="海風色調濾鏡">
                <button
                  v-for="option in PHOTO_FILTER_OPTIONS"
                  :key="option.id"
                  type="button"
                  class="filter-pill"
                  :class="{ 'filter-pill-active': filter === option.id }"
                  @click="filter = option.id"
                >
                  {{ option.label }}
                </button>
              </div>
            </div>
          </div>
        </template>

        <template v-else>
          <UploadCloud :size="24" class="dropzone-icon" />
          <p class="dropzone-hint">或將相片直接拖曳至此處（支援 JPG / PNG / WebP）</p>
        </template>
      </div>

      <p v-if="props.photoError" class="form-error-msg" role="alert">
        {{ props.photoError }}
      </p>
    </div>

    <!-- 步驟 02：填寫船員真實姓名與船員編號 -->
    <div class="form-card">
      <div class="step-header">
        <span class="step-badge">02</span>
        <div class="step-title-group">
          <h2 class="step-title">填寫船員真實姓名</h2>
        </div>
      </div>

      <div class="field-group">
        <div class="field-label-row">
          <label for="crew-name-input" class="field-label">
            <span>真實姓名</span>
            <span class="required-badge">必填</span>
          </label>
          <span class="char-counter">{{ name.length }} / 16</span>
        </div>
        <input
          id="crew-name-input"
          ref="nameInput"
          v-model="name"
          type="text"
          maxlength="16"
          required
          aria-required="true"
          aria-describedby="crew-name-warning"
          :aria-invalid="isNameEmpty"
          placeholder="請輸入正確的人名（必填，例如：王小明）"
          class="text-input"
          :class="{ 'text-input-required-empty': isNameEmpty }"
          data-testid="input-crew-name"
        />

        <div
          id="crew-name-warning"
          class="name-warning-alert"
          role="alert"
          data-testid="name-warning-alert"
        >
          <AlertTriangle :size="20" class="name-warning-icon" aria-hidden="true" />
          <div class="name-warning-content">
            <strong class="name-warning-title">重要提醒：一定要輸入正確的人名！</strong>
            <p class="name-warning-desc">
              船員證將直接印製您填寫的姓名，請務必輸入正確真實姓名，切勿填寫暱稱、代號或錯別字；未填寫正確人名將無法下載或分享。
            </p>
          </div>
        </div>
      </div>

      <div class="serial-meta-bar">
        <div class="serial-info">
          <span class="serial-caption">登船編號</span>
          <span class="serial-code">{{ props.serialNumber }}</span>
          <span class="serial-date">{{ props.boardingDate }}</span>
        </div>
        <button
          type="button"
          class="btn-reroll"
          data-testid="btn-reroll-serial"
          @click="emit('reroll-serial')"
        >
          <Dices :size="15" />
          <span>重抽編號</span>
        </button>
      </div>
    </div>

    <!-- 步驟 03：選擇所屬地區艦隊 -->
    <div class="form-card">
      <div class="step-header">
        <span class="step-badge">03</span>
        <div class="step-title-group">
          <h2 class="step-title">選擇地區艦隊</h2>
          <p class="step-desc">挑選你的啟航艦隊，船員證將套用專屬艦隊章戳</p>
        </div>
      </div>

      <div class="fleet-grid" role="radiogroup" aria-label="地區艦隊選擇">
        <button
          v-for="fleet in FLEET_OPTIONS"
          :key="fleet.id"
          type="button"
          role="radio"
          :aria-checked="fleetId === fleet.id"
          class="fleet-card"
          :class="{ 'fleet-card-active': fleetId === fleet.id }"
          :data-testid="`fleet-option-${fleet.id}`"
          @click="fleetId = fleet.id"
        >
          <div class="fleet-card-top">
            <span
              class="fleet-accent-dot"
              :style="{ backgroundColor: fleet.accentColor }"
              aria-hidden="true"
            ></span>
            <span class="fleet-region-tag">{{ fleet.label }}</span>
            <Check v-if="fleetId === fleet.id" :size="16" class="fleet-check-icon" />
          </div>
          <span class="fleet-title">{{ fleet.fleetTitle }}</span>
          <span class="fleet-en">{{ fleet.englishLabel }}</span>
          <span class="fleet-tagline">{{ fleet.tagline }}</span>
        </button>
      </div>
    </div>

    <!-- 產出與下載行動區 -->
    <div class="export-actions">
      <div
        v-if="isNameEmpty"
        class="download-name-guard"
        data-testid="download-name-guard"
      >
        <AlertTriangle :size="16" class="guard-icon" aria-hidden="true" />
        <span>請先於步驟 02 輸入正確的人名，才能下載或分享船員證</span>
        <button
          type="button"
          class="btn-focus-name"
          data-testid="btn-focus-name"
          @click="focusNameInput"
        >
          前往填寫
        </button>
      </div>

      <button
        type="button"
        class="btn-download-primary"
        :class="{ 'is-blocked-by-name': isNameEmpty }"
        :disabled="props.isDownloading || isNameEmpty"
        data-testid="btn-download-card"
        @click="emit('download')"
      >
        <Download :size="20" />
        <span>{{ props.isDownloading ? '正在產生高畫質船員證…' : '下載高畫質船員證 (PNG)' }}</span>
      </button>

      <div class="secondary-action-row">
        <button
          v-if="props.canShare"
          type="button"
          class="btn-secondary-action"
          :disabled="props.isDownloading || isNameEmpty"
          @click="emit('share')"
        >
          <Share2 :size="17" />
          <span>分享船員證</span>
        </button>

        <button
          type="button"
          class="btn-secondary-action"
          @click="emit('reset-all')"
        >
          <RotateCcw :size="16" />
          <span>全部重設</span>
        </button>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import {
  AlertTriangle,
  Camera,
  Check,
  Dices,
  Download,
  ImagePlus,
  RotateCcw,
  Share2,
  Trash2,
  UploadCloud,
} from 'lucide-vue-next';
import { computed, ref, useTemplateRef } from 'vue';
import { FLEET_OPTIONS, PHOTO_FILTER_OPTIONS } from '@/constants/fleets';
import type { FleetId, PhotoToneFilter } from '@/types/crew';

const props = defineProps<{
  serialNumber: string;
  boardingDate: string;
  photoUrl: string | null;
  photoError: string | null;
  isPhotoLoading: boolean;
  canShare: boolean;
  isDownloading: boolean;
}>();

const name = defineModel<string>('name', { required: true });
const fleetId = defineModel<FleetId>('fleetId', { required: true });
const zoom = defineModel<number>('zoom', { required: true });
const filter = defineModel<PhotoToneFilter>('filter', { required: true });

const emit = defineEmits<{
  (e: 'open-camera'): void;
  (e: 'select-file', file: File): void;
  (e: 'clear-photo'): void;
  (e: 'reset-framing'): void;
  (e: 'reroll-serial'): void;
  (e: 'download'): void;
  (e: 'share'): void;
  (e: 'reset-all'): void;
}>();

const fileInputEl = useTemplateRef<HTMLInputElement>('fileInput');
const nameInputEl = useTemplateRef<HTMLInputElement>('nameInput');
const isDraggingFile = ref(false);
const isNameEmpty = computed(() => name.value.trim().length === 0);

function focusNameInput() {
  nameInputEl.value?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  nameInputEl.value?.focus();
}

function triggerFilePicker() {
  fileInputEl.value?.click();
}

function handleFileInputChange(event: Event) {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];
  if (file) {
    emit('select-file', file);
  }
  target.value = '';
}

function handleFileDrop(event: DragEvent) {
  isDraggingFile.value = false;
  const file = event.dataTransfer?.files?.[0];
  if (file) {
    emit('select-file', file);
  }
}
</script>

<style scoped>
.form-panel {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.form-card {
  padding: 1.35rem;
  border-radius: var(--radius-lg);
  background-color: var(--color-paper-card);
  border: 1.5px solid var(--color-border-soft);
  box-shadow: var(--shadow-paper);
}

.step-header {
  display: flex;
  align-items: flex-start;
  gap: 0.85rem;
  margin-bottom: 1.05rem;
}

.step-badge {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background-color: var(--color-ink-navy);
  color: var(--color-paper);
  font-family: var(--font-mono);
  font-size: 0.84rem;
  font-weight: 700;
}

.step-title-group {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.step-title {
  font-family: var(--font-serif);
  font-size: 1.15rem;
  font-weight: 700;
  color: var(--color-ink-navy);
}

.step-desc {
  font-size: 0.85rem;
  color: var(--color-ink-muted);
}

.photo-action-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
  margin-bottom: 0.85rem;
}

.btn-photo-camera,
.btn-photo-upload {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.78rem 1rem;
  border-radius: var(--radius-md);
  font-weight: 700;
  font-size: 0.92rem;
  cursor: pointer;
  transition: transform 0.18s var(--ease-smooth), background-color 0.2s ease, border-color 0.2s ease;
}

.btn-photo-camera {
  background-color: var(--color-ink-navy);
  color: var(--color-paper-card);
  border: 1.5px solid var(--color-ink-navy);
}

.btn-photo-camera:hover {
  background-color: var(--color-ocean-mid);
  border-color: var(--color-ocean-mid);
  transform: translateY(-1px);
}

.btn-photo-upload {
  background-color: var(--color-paper-warm);
  color: var(--color-ink-navy);
  border: 1.5px solid var(--color-border-strong);
}

.btn-photo-upload:hover {
  background-color: var(--color-ocean-pale);
  transform: translateY(-1px);
}

.dropzone {
  padding: 1rem;
  border-radius: var(--radius-md);
  border: 1.5px dashed var(--color-border-strong);
  background-color: rgba(246, 242, 233, 0.75);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
  transition: border-color 0.2s ease, background-color 0.2s ease;
}

.dropzone-active {
  border-color: var(--color-sunset-coral);
  background-color: rgba(212, 136, 106, 0.1);
}

.dropzone-has-photo {
  border-style: solid;
  border-color: var(--color-border-soft);
  align-items: stretch;
  gap: 0.9rem;
}

.dropzone-icon {
  color: var(--color-ocean-mid);
}

.dropzone-hint,
.dropzone-status {
  font-size: 0.83rem;
  color: var(--color-ink-muted);
  text-align: center;
}

.uploaded-summary {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.uploaded-thumb {
  width: 52px;
  height: 52px;
  border-radius: 10px;
  object-fit: cover;
  border: 2px solid var(--color-ink-navy);
  flex-shrink: 0;
}

.uploaded-meta {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.uploaded-label {
  font-size: 0.9rem;
  font-weight: 700;
  color: var(--color-ink-navy);
}

.uploaded-tip {
  font-size: 0.78rem;
  color: var(--color-ink-muted);
}

.btn-remove-photo {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.42rem 0.75rem;
  border-radius: var(--radius-pill);
  border: 1px solid var(--color-border-strong);
  background-color: var(--color-paper-card);
  font-size: 0.8rem;
  cursor: pointer;
}

.btn-remove-photo:hover {
  border-color: var(--color-sunset-coral-dark);
  color: var(--color-sunset-coral-dark);
}

.framing-controls {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
  padding-top: 0.75rem;
  border-top: 1px solid var(--color-border-soft);
}

.slider-row,
.filter-row {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
}

.control-label {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.84rem;
  font-weight: 700;
  color: var(--color-ink-navy);
}

.zoom-value {
  font-family: var(--font-mono);
  font-size: 0.8rem;
  color: var(--color-ocean-mid);
}

.slider-wrap {
  display: flex;
  align-items: center;
  gap: 0.7rem;
}

.zoom-slider {
  flex: 1;
  accent-color: var(--color-ink-navy);
  cursor: pointer;
}

.btn-reset-framing {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.3rem 0.65rem;
  border-radius: var(--radius-pill);
  border: 1px solid var(--color-border-strong);
  background-color: var(--color-paper-card);
  font-size: 0.78rem;
  cursor: pointer;
}

.filter-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.filter-pill {
  padding: 0.42rem 0.9rem;
  border-radius: var(--radius-pill);
  border: 1.5px solid var(--color-border-strong);
  background-color: var(--color-paper-card);
  font-size: 0.82rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.18s ease;
}

.filter-pill-active {
  background-color: var(--color-ink-navy);
  border-color: var(--color-ink-navy);
  color: var(--color-paper-card);
  font-weight: 700;
}

.form-error-msg {
  margin-top: 0.65rem;
  font-size: 0.85rem;
  color: #B4432C;
  font-weight: 500;
}

.field-group {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
}

.field-label-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.field-label {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.92rem;
  font-weight: 700;
  color: var(--color-ink-navy);
}

.required-badge {
  display: inline-flex;
  align-items: center;
  padding: 0.1rem 0.45rem;
  border-radius: var(--radius-pill);
  background-color: #C83E2B;
  color: #FFFFFF;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.04em;
}

.char-counter {
  font-family: var(--font-mono);
  font-size: 0.78rem;
  color: var(--color-ink-muted);
}

.text-input {
  width: 100%;
  padding: 0.78rem 1rem;
  border-radius: var(--radius-md);
  border: 1.5px solid var(--color-border-strong);
  background-color: var(--color-paper);
  font-size: 1rem;
  font-weight: 500;
  transition: border-color 0.2s ease, background-color 0.2s ease, box-shadow 0.2s ease;
}

.text-input-required-empty {
  border-color: #C83E2B;
  background-color: #FFF9F8;
}

.text-input:focus {
  border-color: var(--color-ink-navy);
  background-color: #FFFFFF;
  box-shadow: 0 0 0 3px rgba(26, 58, 82, 0.14);
}

.text-input-required-empty:focus {
  border-color: #C83E2B;
  box-shadow: 0 0 0 3px rgba(200, 62, 43, 0.2);
}

.name-warning-alert {
  margin-top: 0.35rem;
  padding: 0.85rem 0.95rem;
  border-radius: var(--radius-md);
  background-color: #FFF1EE;
  border: 2px solid #C83E2B;
  border-left: 6px solid #C83E2B;
  display: flex;
  align-items: flex-start;
  gap: 0.65rem;
}

.name-warning-icon {
  flex-shrink: 0;
  margin-top: 0.12rem;
  color: #C83E2B;
}

.name-warning-content {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
}

.name-warning-title {
  font-size: 0.95rem;
  font-weight: 900;
  color: #9E2A1B;
  line-height: 1.35;
}

.name-warning-desc {
  font-size: 0.83rem;
  font-weight: 500;
  color: #6E1F14;
  line-height: 1.5;
}

.serial-meta-bar {
  margin-top: 0.85rem;
  padding: 0.65rem 0.85rem;
  border-radius: var(--radius-md);
  background-color: var(--color-paper-warm);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

.serial-info {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.serial-caption {
  font-size: 0.78rem;
  color: var(--color-ink-muted);
}

.serial-code,
.serial-date {
  font-family: var(--font-mono);
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--color-ink-navy);
}

.serial-date {
  opacity: 0.72;
}

.btn-reroll {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  flex-shrink: 0;
  white-space: nowrap;
  padding: 0.38rem 0.78rem;
  border-radius: var(--radius-pill);
  border: 1px solid var(--color-border-strong);
  background-color: var(--color-paper-card);
  font-size: 0.8rem;
  font-weight: 700;
  cursor: pointer;
}

.btn-reroll:hover {
  background-color: var(--color-ocean-pale);
}

.fleet-grid {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 0.75rem;
}

.fleet-card {
  grid-column: span 2;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  text-align: left;
  gap: 0.28rem;
  padding: 0.9rem;
  border-radius: var(--radius-md);
  border: 1.5px solid var(--color-border-strong);
  background-color: var(--color-paper);
  cursor: pointer;
  transition: transform 0.18s var(--ease-smooth), border-color 0.18s ease, box-shadow 0.18s ease;
}

.fleet-card:nth-child(4),
.fleet-card:nth-child(5) {
  grid-column: span 3;
}

.fleet-card:hover {
  transform: translateY(-2px);
  border-color: var(--color-ocean-mid);
}

.fleet-card-active {
  background-color: #FFFFFF;
  border-color: var(--color-ink-navy);
  box-shadow: 0 0 0 1.5px var(--color-ink-navy), var(--shadow-paper);
}

.fleet-card-top {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 0.4rem;
  margin-bottom: 0.15rem;
}

.fleet-accent-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
}

.fleet-region-tag {
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--color-ink-muted);
}

.fleet-check-icon {
  margin-left: auto;
  color: var(--color-ink-navy);
}

.fleet-title {
  font-family: var(--font-serif);
  font-size: 1.05rem;
  font-weight: 900;
  color: var(--color-ink-navy);
}

.fleet-en {
  font-family: var(--font-mono);
  font-size: 0.65rem;
  letter-spacing: 0.04em;
  color: var(--color-ink-muted);
}

.fleet-tagline {
  font-size: 0.76rem;
  color: var(--color-ink-muted);
  margin-top: 0.15rem;
}

.export-actions {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.download-name-guard {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  padding: 0.65rem 0.85rem;
  border-radius: var(--radius-md);
  background-color: #FFF1EE;
  border: 1.5px solid #C83E2B;
  color: #9E2A1B;
  font-size: 0.84rem;
  font-weight: 700;
  line-height: 1.4;
}

.guard-icon {
  flex-shrink: 0;
  color: #C83E2B;
}

.btn-focus-name {
  margin-left: auto;
  flex-shrink: 0;
  padding: 0.3rem 0.72rem;
  border-radius: var(--radius-pill);
  border: 1.5px solid #C83E2B;
  background-color: #FFFFFF;
  color: #9E2A1B;
  font-size: 0.78rem;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 0.18s ease, color 0.18s ease;
}

.btn-focus-name:hover {
  background-color: #C83E2B;
  color: #FFFFFF;
}

.btn-download-primary {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.6rem;
  width: 100%;
  padding: 1rem 1.5rem;
  border-radius: var(--radius-md);
  border: none;
  background-color: var(--color-sunset-coral-dark);
  color: #FFFFFF;
  font-size: 1.02rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  box-shadow: var(--shadow-float);
  cursor: pointer;
  transition: transform 0.2s var(--ease-smooth), background-color 0.2s ease;
}

.btn-download-primary:hover:not(:disabled) {
  background-color: var(--color-ink-navy);
  transform: translateY(-2px);
}

.btn-download-primary:disabled {
  opacity: 0.65;
  cursor: wait;
}

.btn-download-primary.is-blocked-by-name:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.btn-secondary-action:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.secondary-action-row {
  display: flex;
  gap: 0.75rem;
}

.btn-secondary-action {
  flex: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
  padding: 0.72rem 1rem;
  border-radius: var(--radius-md);
  border: 1.5px solid var(--color-border-strong);
  background-color: var(--color-paper-card);
  font-size: 0.9rem;
  font-weight: 700;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.btn-secondary-action:hover {
  background-color: var(--color-paper-warm);
}

@media (max-width: 640px) {
  .photo-action-grid {
    grid-template-columns: 1fr;
  }

  .fleet-grid {
    grid-template-columns: 1fr;
  }

  .fleet-card,
  .fleet-card:nth-child(4),
  .fleet-card:nth-child(5) {
    grid-column: auto;
  }
}
</style>
