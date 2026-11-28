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
          <span>TAIWAN MARITIME CREW PASS · 2026</span>
        </p>

        <h1 class="hero-title">
          <span class="hero-title-en">Forever Young</span>
          <span class="hero-title-zh">夢想啟航</span>
        </h1>

        <p class="hero-subtitle">
          迎向微鹹海風，拍下或挑選一張你的微笑照片，<br class="subtitle-break" />
          選擇專屬艦隊，領取印有你名字的文青航行船員證。
        </p>

        <div class="hero-actions">
          <a href="#crew-studio" class="hero-cta">
            <span>打造我的船員證</span>
            <ArrowDown class="cta-icon" :size="18" />
          </a>
          <span class="hero-fleet-badges">南部艦隊 · 雲嘉艦隊 · 中部艦隊</span>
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
import { ArrowDown } from 'lucide-vue-next';
import OceanWavesSvg from '@/components/OceanWavesSvg.vue';
import SailingShipSvg from '@/components/SailingShipSvg.vue';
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

.hero-cta {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  padding: 0.8rem 1.75rem;
  border-radius: var(--radius-pill);
  background-color: var(--color-ink-navy);
  color: var(--color-paper-card);
  text-decoration: none;
  font-weight: 700;
  letter-spacing: 0.06em;
  box-shadow: var(--shadow-paper);
  transition: transform 0.22s var(--ease-smooth), background-color 0.22s ease;
}

.hero-cta:hover {
  background-color: var(--color-sunset-coral-dark);
  transform: translateY(-2px);
}

.cta-icon {
  transition: transform 0.22s var(--ease-smooth);
}

.hero-cta:hover .cta-icon {
  transform: translateY(2px);
}

.hero-fleet-badges {
  font-family: var(--font-serif);
  font-size: 0.86rem;
  font-weight: 700;
  color: var(--color-ocean-mid);
  letter-spacing: 0.08em;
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
