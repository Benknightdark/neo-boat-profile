<template>
  <div
    class="ocean-waves-stage"
    :class="props.layer === 'front' ? 'ocean-waves-front' : 'ocean-waves-back'"
    aria-hidden="true"
  >
    <!-- 後景三層大海：遠海、中遠洋流、托船主浪 -->
    <template v-if="props.layer === 'back'">
      <div class="wave-track-wrap wave-layer-distant fy-anim-heave">
        <svg
          class="wave-svg fy-anim-wave wave-speed-slow"
          viewBox="0 0 2880 180"
          preserveAspectRatio="none"
        >
          <path
            d="M0 48 Q 180 20, 360 48 T 720 48 T 1080 48 T 1440 48 T 1800 48 T 2160 48 T 2520 48 T 2880 48 L 2880 180 L 0 180 Z"
            fill="#A6C8DA"
            opacity="0.72"
          />
          <path
            d="M0 48 Q 180 20, 360 48 T 720 48 T 1080 48 T 1440 48 T 1800 48 T 2160 48 T 2520 48 T 2880 48"
            fill="none"
            stroke="#FBF9F4"
            stroke-width="2.5"
            opacity="0.65"
          />
        </svg>
      </div>

      <div class="wave-track-wrap wave-layer-mid">
        <svg
          class="wave-svg fy-anim-wave wave-speed-mid"
          viewBox="0 0 2880 180"
          preserveAspectRatio="none"
        >
          <path
            d="M0 54 Q 120 26, 240 54 T 480 54 T 720 54 T 960 54 T 1200 54 T 1440 54 T 1680 54 T 1920 54 T 2160 54 T 2400 54 T 2640 54 T 2880 54 L 2880 180 L 0 180 Z"
            fill="#6697B4"
            opacity="0.88"
          />
          <path
            d="M0 54 Q 120 26, 240 54 T 480 54 T 720 54 T 960 54 T 1200 54 T 1440 54 T 1680 54 T 1920 54 T 2160 54 T 2400 54 T 2640 54 T 2880 54"
            fill="none"
            stroke="#F6F2E9"
            stroke-width="2.5"
            stroke-dasharray="28 18 12 22"
            stroke-linecap="round"
            opacity="0.58"
          />
        </svg>
      </div>

      <div class="wave-track-wrap wave-layer-main fy-anim-heave-alt">
        <svg
          class="wave-svg fy-anim-wave wave-speed-steady"
          viewBox="0 0 2880 180"
          preserveAspectRatio="none"
        >
          <path
            d="M0 44 Q 180 12, 360 44 T 720 44 T 1080 44 T 1440 44 T 1800 44 T 2160 44 T 2520 44 T 2880 44 L 2880 180 L 0 180 Z"
            fill="#3D6E8C"
          />
          <path
            d="M0 44 Q 180 12, 360 44 T 720 44 T 1080 44 T 1440 44 T 1800 44 T 2160 44 T 2520 44 T 2880 44"
            fill="none"
            stroke="#FBF9F4"
            stroke-width="3.5"
            stroke-linecap="round"
            opacity="0.72"
          />
        </svg>
      </div>
    </template>

    <!-- 前景浪沫層：覆蓋於大船吃水線前方，與大船形成前後景深 -->
    <template v-else>
      <div class="wave-track-wrap wave-layer-foam">
        <svg
          class="wave-svg fy-anim-wave wave-speed-fast"
          viewBox="0 0 2880 130"
          preserveAspectRatio="none"
        >
          <path
            d="M0 44 Q 120 14, 240 44 T 480 44 T 720 44 T 960 44 T 1200 44 T 1440 44 T 1680 44 T 1920 44 T 2160 44 T 2400 44 T 2640 44 T 2880 44 L 2880 130 L 0 130 Z"
            fill="#1A3A52"
            opacity="0.92"
          />
          <path
            d="M0 44 Q 120 14, 240 44 T 480 44 T 720 44 T 960 44 T 1200 44 T 1440 44 T 1680 44 T 1920 44 T 2160 44 T 2400 44 T 2640 44 T 2880 44"
            fill="none"
            stroke="#FBF9F4"
            stroke-width="4"
            stroke-linecap="round"
            opacity="0.88"
          />
          <!-- 細緻海沫弧線 -->
          <path
            d="M90 68 Q 160 56, 230 68 M570 72 Q 640 60, 710 72 M1050 66 Q 1120 54, 1190 66 M1530 68 Q 1600 56, 1670 68 M2010 72 Q 2080 60, 2150 72 M2490 66 Q 2560 54, 2630 66"
            fill="none"
            stroke="#D6E6EE"
            stroke-width="2.5"
            stroke-linecap="round"
            opacity="0.65"
          />
        </svg>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
// 定義前後浪層屬性
const props = withDefaults(
  defineProps<{
    layer?: 'back' | 'front';
  }>(),
  {
    layer: 'back',
  },
);
</script>

<style scoped>
.ocean-waves-stage {
  position: absolute;
  inset: auto 0 0 0;
  pointer-events: none;
  overflow: hidden;
}

.ocean-waves-back {
  height: 156px;
  z-index: 2;
}

.ocean-waves-front {
  height: 68px;
  z-index: 4;
}

.wave-track-wrap {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  overflow: hidden;
}

.wave-layer-distant {
  height: 152px;
}

.wave-layer-mid {
  height: 124px;
}

.wave-layer-main {
  height: 98px;
}

.wave-layer-foam {
  height: 64px;
}

.wave-svg {
  width: 200%;
  height: 100%;
  display: block;
  will-change: transform;
}

.wave-speed-slow {
  animation: fy-wave-drift 28s linear infinite;
}

.wave-speed-mid {
  animation: fy-wave-drift 19s linear infinite reverse;
}

.wave-speed-steady {
  animation: fy-wave-drift 14s linear infinite;
}

.wave-speed-fast {
  animation: fy-wave-drift 10s linear infinite;
}

.fy-anim-heave {
  animation: fy-wave-heave 6.5s ease-in-out infinite;
}

.fy-anim-heave-alt {
  animation: fy-wave-heave 5.2s ease-in-out -2.1s infinite;
}
</style>
