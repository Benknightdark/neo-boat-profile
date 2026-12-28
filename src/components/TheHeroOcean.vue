<template>
  <header class="hero-ocean">
    <!-- 頂部經典航海標語橫條 -->
    <div class="hero-marquee">
      <div class="hero-marquee-inner">
        <span class="marquee-en">FOREVER YOUNG</span>
        <span class="marquee-arrow" aria-hidden="true">→</span>
        <span class="marquee-zh">夢想啟航</span>
        <span class="marquee-arrow" aria-hidden="true">→</span>
        <span class="marquee-en">FOREVER YOUNG</span>
      </div>
    </div>

    <!-- 天空晨曦光暈、羅盤旭日與海鷗插畫 -->
    <div class="hero-sky">
      <div class="hero-compass-sun fy-anim-compass" aria-hidden="true">
        <svg viewBox="0 0 240 240" class="compass-svg">
          <circle cx="120" cy="120" r="88" fill="#D4886A" opacity="0.16" />
          <circle
            cx="120"
            cy="120"
            r="106"
            fill="none"
            stroke="#1A3A52"
            stroke-width="1.2"
            stroke-dasharray="4 6"
            opacity="0.32"
          />
          <circle
            cx="120"
            cy="120"
            r="70"
            fill="none"
            stroke="#3D6E8C"
            stroke-width="1"
            opacity="0.3"
          />
          <path
            d="M120 8 V24 M120 216 V232 M8 120 H24 M216 120 H232"
            stroke="#1A3A52"
            stroke-width="1.5"
            stroke-linecap="round"
            opacity="0.35"
          />
        </svg>
      </div>

      <!-- 滑翔海鷗群 SVG -->
      <svg
        class="hero-seagulls fy-anim-seagull"
        viewBox="0 0 320 90"
        aria-hidden="true"
      >
        <path
          d="M28 42 Q 46 26, 62 38 Q 78 24, 98 34 Q 78 32, 62 44 Q 46 34, 28 42 Z"
          fill="#1A3A52"
          opacity="0.72"
        />
        <path
          d="M210 28 Q 224 16, 236 25 Q 250 14, 266 22 Q 250 21, 236 29 Q 224 22, 210 28 Z"
          fill="#3D6E8C"
          opacity="0.65"
        />
        <path
          d="M262 56 Q 272 48, 280 54 Q 290 46, 300 52 Q 290 51, 280 57 Q 272 52, 262 56 Z"
          fill="#1A3A52"
          opacity="0.5"
        />
      </svg>

      <!-- 主視覺文青品牌標語 -->
      <div class="hero-content">
        <p class="hero-kicker">
          <span class="kicker-dot" aria-hidden="true"></span>
          <span>2027</span>
        </p>

        <h1 class="hero-title">
          <span class="hero-title-en">Forever Young</span>
          <span class="hero-title-zh">夢想啟航</span>
        </h1>


        <div class="hero-actions">
          <div class="hero-cta-row">
            <a href="#crew-studio" class="hero-cta">
              <span>打造我的船員證</span>
              <ArrowDown class="cta-icon" :size="18" />
            </a>
            <button
              type="button"
              class="hero-cta-secondary fy-anim-qr-cta"
              :disabled="isDownloadingMapQr"
              data-testid="btn-download-map-qr"
              @click="handleDownloadMapQr"
            >
              <span class="cta-sheen" aria-hidden="true">
                <span class="cta-sheen-bar fy-anim-qr-sheen"></span>
              </span>
              <QrCode class="qr-cta-icon fy-anim-qr-icon" :size="18" />
              <span class="qr-cta-label">下載登島地圖QR Code</span>
            </button>
          </div>
          <p v-if="mapQrError" class="hero-qr-error" role="alert">
            {{ mapQrError }}
          </p>
        </div>
      </div>
    </div>

    <!-- 動態海洋與大船舞台（後層海浪 -> 航行大船 -> 前層浪沫） -->
    <div class="hero-sea-stage">
      <OceanWavesSvg layer="back" />
      <SailingShipSvg />
      <OceanWavesSvg layer="front" />
    </div>
  </header>
</template>

<script setup lang="ts">
import { ArrowDown, QrCode } from 'lucide-vue-next';
import { ref } from 'vue';
import OceanWavesSvg from '@/components/OceanWavesSvg.vue';
import SailingShipSvg from '@/components/SailingShipSvg.vue';
import { MAP_QR_FILENAME, exportMapQrBlob } from '@/utils/mapQrRenderer';

const isDownloadingMapQr = ref(false);
const mapQrError = ref<string | null>(null);

async function handleDownloadMapQr() {
  if (isDownloadingMapQr.value) {
    return;
  }
  isDownloadingMapQr.value = true;
  mapQrError.value = null;

  try {
    const blob = await exportMapQrBlob();
    const downloadUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = MAP_QR_FILENAME;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
  } catch (error) {
    mapQrError.value =
      error instanceof Error ? error.message : '下載失敗，請稍後再試。';
  } finally {
    isDownloadingMapQr.value = false;
  }
}
</script>

<style scoped>
.hero-ocean {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-height: clamp(500px, 60vh, 620px);
  overflow: hidden;
  background: linear-gradient(
    180deg,
    #FBF9F4 0%,
    #EFE9DC 44%,
    #DCEAEF 80%,
    #C5DCEA 100%
  );
  border-bottom: 2px solid var(--color-ink-navy);
}

.hero-marquee {
  background-color: var(--color-ink-navy);
  color: var(--color-paper);
  border-bottom: 2px solid rgba(199, 162, 107, 0.48);
  padding: 0.55rem 1rem;
}

.hero-marquee-inner {
  max-width: var(--container-max);
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.85rem;
  font-size: 0.78rem;
  letter-spacing: 0.14em;
}

.marquee-en {
  font-family: var(--font-mono);
  font-weight: 700;
}

.marquee-zh {
  font-family: var(--font-serif);
  font-weight: 700;
  font-size: 0.86rem;
  color: #F6F2E9;
}

.marquee-arrow {
  color: var(--color-sunset-coral);
  font-family: var(--font-mono);
}

.hero-sky {
  position: relative;
  z-index: 5;
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem 1.25rem 0.75rem;
}

.hero-compass-sun {
  position: absolute;
  top: 10%;
  right: clamp(4%, 12vw, 18%);
  width: clamp(140px, 20vw, 220px);
  aspect-ratio: 1;
  pointer-events: none;
  z-index: 1;
}

.fy-anim-compass {
  animation: fy-compass-breathe 14s ease-in-out infinite;
}

.compass-svg {
  width: 100%;
  height: 100%;
}

.hero-seagulls {
  position: absolute;
  top: 14%;
  left: clamp(4%, 10vw, 15%);
  width: clamp(170px, 24vw, 280px);
  pointer-events: none;
  z-index: 1;
}

.fy-anim-seagull {
  animation: fy-seagull-glide 9s ease-in-out infinite;
}

.hero-content {
  position: relative;
  z-index: 2;
  max-width: 720px;
  text-align: center;
}

.hero-kicker {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.3rem 0.85rem;
  border-radius: var(--radius-pill);
  border: 1px solid var(--color-border-strong);
  background-color: rgba(251, 249, 244, 0.75);
  font-family: var(--font-mono);
  font-size: 0.74rem;
  letter-spacing: 0.1em;
  color: var(--color-ink-muted);
  margin-bottom: 0.85rem;
}

.kicker-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background-color: var(--color-sunset-coral);
}

.hero-title {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.15rem;
  margin-bottom: 0.9rem;
}

.hero-title-en {
  font-family: var(--font-display);
  font-style: italic;
  font-weight: 700;
  font-size: clamp(1.75rem, 4vw, 2.75rem);
  color: var(--color-ocean-mid);
  line-height: 1.1;
  letter-spacing: 0.02em;
}

.hero-title-zh {
  font-family: var(--font-serif);
  font-weight: 900;
  font-size: clamp(2.4rem, 6vw, 4rem);
  color: var(--color-ink-navy);
  line-height: 1.12;
  letter-spacing: 0.12em;
  text-shadow: 3px 3px 0 rgba(212, 136, 106, 0.24);
}

.hero-subtitle {
  font-size: clamp(0.95rem, 2vw, 1.08rem);
  color: var(--color-ink-muted);
  max-width: 540px;
  margin: 0 auto 1.35rem;
}

.hero-actions {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.65rem;
}

.hero-cta-row {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.hero-cta {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  padding: 0.8rem 1.75rem;
  border-radius: var(--radius-pill);
  border: 1.5px solid var(--color-ink-navy);
  background-color: var(--color-ink-navy);
  color: var(--color-paper-card);
  text-decoration: none;
  font-weight: 700;
  letter-spacing: 0.06em;
  box-shadow: var(--shadow-paper);
  transition: transform 0.22s var(--ease-smooth), background-color 0.22s ease, border-color 0.22s ease;
}

.hero-cta:hover {
  background-color: var(--color-sunset-coral-dark);
  border-color: var(--color-sunset-coral-dark);
  transform: translateY(-2px);
}

.hero-cta-secondary {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.82rem 1.55rem;
  border-radius: var(--radius-pill);
  border: 2px solid #9A4D31;
  background: linear-gradient(135deg, #D98B6C 0%, #BA6444 100%);
  color: #FFFFFF;
  font-size: 1rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  overflow: visible;
  box-shadow: 0 10px 26px -6px rgba(186, 100, 68, 0.58), 0 0 0 3px rgba(217, 139, 108, 0.24);
  cursor: pointer;
  transition: transform 0.22s var(--ease-smooth), filter 0.22s ease, box-shadow 0.22s ease;
}

.fy-anim-qr-cta {
  animation: fy-qr-cta-bounce 2.2s ease-in-out infinite;
}

.fy-anim-qr-cta::after {
  content: '';
  position: absolute;
  inset: -2px;
  border-radius: inherit;
  border: 3px solid rgba(212, 136, 106, 0.88);
  pointer-events: none;
  animation: fy-qr-cta-ring 1.8s cubic-bezier(0.22, 0.61, 0.36, 1) infinite;
}

.cta-sheen {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  overflow: hidden;
  pointer-events: none;
}

.cta-sheen-bar {
  position: absolute;
  top: -20%;
  left: 0;
  width: 36%;
  height: 140%;
  background: linear-gradient(
    90deg,
    rgba(255, 255, 255, 0) 0%,
    rgba(255, 255, 255, 0.58) 50%,
    rgba(255, 255, 255, 0) 100%
  );
  transform: translate3d(-160%, 0, 0) skewX(-24deg);
}

.fy-anim-qr-sheen {
  animation: fy-qr-cta-sheen 2.6s ease-in-out infinite;
}

.qr-cta-icon,
.qr-cta-label {
  position: relative;
  z-index: 1;
}

.fy-anim-qr-icon {
  animation: fy-qr-icon-pop 2.2s ease-in-out infinite;
}

.hero-cta-secondary:hover:not(:disabled) {
  animation-play-state: paused;
  filter: brightness(1.06);
  transform: translateY(-3px) scale(1.05);
  box-shadow: 0 14px 30px -6px rgba(186, 100, 68, 0.68), 0 0 0 4px rgba(217, 139, 108, 0.32);
}

.hero-cta-secondary:hover:not(:disabled)::after,
.hero-cta-secondary:disabled,
.hero-cta-secondary:disabled::after,
.hero-cta-secondary:disabled .cta-sheen-bar,
.hero-cta-secondary:disabled .qr-cta-icon {
  animation-play-state: paused;
}

.hero-cta-secondary:disabled {
  opacity: 0.65;
  cursor: wait;
}

.hero-qr-error {
  font-size: 0.84rem;
  font-weight: 700;
  color: #B4432C;
}

.cta-icon {
  transition: transform 0.22s var(--ease-smooth);
}

.hero-cta:hover .cta-icon {
  transform: translateY(2px);
}

.hero-sea-stage {
  position: relative;
  height: 210px;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  margin-top: 0.35rem;
}

@media (max-width: 640px) {
  .hero-marquee-inner {
    font-size: 0.68rem;
    gap: 0.5rem;
  }

  .subtitle-break {
    display: none;
  }

  .hero-sea-stage {
    height: 176px;
  }
}
</style>
