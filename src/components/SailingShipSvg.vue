<template>
  <div class="sailing-ship-stage" aria-hidden="true">
    <div class="ship-cruise-wrapper fy-anim-ship-cruise">
      <svg
        class="ship-svg fy-anim-ship-rock"
        viewBox="0 0 420 290"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <!-- 船尾動態浪跡尾流 -->
        <g class="ship-wake fy-anim-wake">
          <path
            d="M16 236 Q 48 228, 78 238 T 134 238"
            stroke="#FBF9F4"
            stroke-width="3.5"
            stroke-linecap="round"
          />
          <path
            d="M32 248 Q 62 241, 90 248 T 142 248"
            stroke="#D6E6EE"
            stroke-width="2.5"
            stroke-linecap="round"
            opacity="0.82"
          />
        </g>

        <!-- 主桅與副桅索具 -->
        <g stroke="#1A3A52" stroke-linecap="round" stroke-linejoin="round">
          <line x1="204" y1="208" x2="204" y2="34" stroke-width="5" />
          <line x1="292" y1="204" x2="298" y2="56" stroke-width="4.5" />
          <!-- 船首斜桅 -->
          <line x1="336" y1="202" x2="398" y2="176" stroke-width="4.5" />
          <!-- 張帆細索 -->
          <line x1="204" y1="42" x2="102" y2="206" stroke-width="2" opacity="0.6" />
          <line x1="204" y1="42" x2="394" y2="176" stroke-width="2" opacity="0.6" />
          <line x1="298" y1="62" x2="204" y2="38" stroke-width="2" opacity="0.55" />
        </g>

        <!-- 桅頂飄揚三角旗（Forever Young 陶橘旗幟） -->
        <g class="ship-flag fy-anim-flag">
          <path
            d="M204 34 L164 44 L174 52 L160 60 L204 54 Z"
            fill="#D4886A"
            stroke="#1A3A52"
            stroke-width="2.5"
            stroke-linejoin="round"
          />
        </g>

        <!-- 後方輔助帆（直幅文青米白帆） -->
        <g class="ship-sail fy-anim-sail">
          <path
            d="M242 74 Q 272 68, 308 66 Q 312 126, 304 186 Q 270 188, 236 182 Q 246 128, 242 74 Z"
            fill="#EFE9DC"
            stroke="#1A3A52"
            stroke-width="3.5"
            stroke-linejoin="round"
          />
          <rect x="244" y="74" width="62" height="7" fill="#D4886A" />
          <rect x="239" y="176" width="64" height="7" fill="#D4886A" />
          <text
            x="275"
            y="122"
            text-anchor="middle"
            fill="#1A3A52"
            font-size="23"
            font-weight="900"
            font-family="'Noto Serif TC', serif"
          >
            夢
          </text>
          <text
            x="275"
            y="152"
            text-anchor="middle"
            fill="#1A3A52"
            font-size="23"
            font-weight="900"
            font-family="'Noto Serif TC', serif"
          >
            想
          </text>
        </g>

        <!-- 前方主三角帆（鼓風帆面＋海浪太陽圓紋） -->
        <g class="ship-main-sail fy-anim-sail">
          <path
            d="M202 44 Q 144 96, 114 184 Q 162 192, 202 188 Z"
            fill="#FBF9F4"
            stroke="#1A3A52"
            stroke-width="3.5"
            stroke-linejoin="round"
          />
          <circle cx="170" cy="142" r="20" fill="#D4886A" opacity="0.92" />
          <path
            d="M158 140 Q 164 134, 170 140 T 182 140 M159 148 Q 165 142, 170 148 T 181 148"
            stroke="#FBF9F4"
            stroke-width="2.2"
            stroke-linecap="round"
          />
        </g>

        <!-- 船首前帆（海沫色小帆） -->
        <path
          d="M298 68 Q 346 112, 376 172 Q 338 176, 314 176 Z"
          fill="#FBF9F4"
          stroke="#1A3A52"
          stroke-width="3"
          stroke-linejoin="round"
        />

        <!-- 甲板小船艙 -->
        <path
          d="M150 206 L168 184 L244 184 L256 206 Z"
          fill="#F6F2E9"
          stroke="#1A3A52"
          stroke-width="3.5"
          stroke-linejoin="round"
        />
        <rect x="176" y="190" width="24" height="11" rx="2" fill="#3D6E8C" />
        <rect x="208" y="190" width="26" height="11" rx="2" fill="#3D6E8C" />

        <!-- 文青大船船身（暖陽陶橘配深海墨藍水線） -->
        <path
          d="M94 206 Q 214 202, 344 188 L322 252 Q 218 266, 120 250 Q 102 230, 94 206 Z"
          fill="#D4886A"
          stroke="#1A3A52"
          stroke-width="4"
          stroke-linejoin="round"
        />
        <path
          d="M110 232 Q 218 242, 330 226 L322 252 Q 218 266, 120 250 Z"
          fill="#1A3A52"
        />

        <!-- 船舷三顆圓窗 -->
        <circle cx="164" cy="221" r="8" fill="#FBF9F4" stroke="#1A3A52" stroke-width="3" />
        <circle cx="206" cy="223" r="8" fill="#FBF9F4" stroke="#1A3A52" stroke-width="3" />
        <circle cx="248" cy="220" r="8" fill="#FBF9F4" stroke="#1A3A52" stroke-width="3" />

        <!-- 船身麻繩裝飾線 -->
        <path
          d="M104 210 Q 152 236, 206 212 Q 262 234, 326 202"
          stroke="#EFE9DC"
          stroke-width="3.5"
          stroke-linecap="round"
        />
      </svg>
    </div>
  </div>
</template>

<script setup lang="ts">
// 純視覺呈現元件：透過 CSS Keyframes 驅動航行與隨浪起伏節奏
</script>

<style scoped>
.sailing-ship-stage {
  position: relative;
  z-index: 3;
  display: flex;
  justify-content: center;
  align-items: flex-end;
  pointer-events: none;
  margin-bottom: -24px;
}

.ship-cruise-wrapper {
  width: min(360px, 78vw);
  will-change: transform;
}

.fy-anim-ship-cruise {
  animation: fy-ship-cruise 11s ease-in-out infinite;
}

.ship-svg {
  width: 100%;
  height: auto;
  transform-origin: 50% 80%;
  will-change: transform;
  filter: drop-shadow(0 12px 18px rgba(18, 41, 58, 0.2));
}

.fy-anim-ship-rock {
  animation: fy-ship-rock 5.4s ease-in-out infinite;
}

.ship-main-sail,
.ship-sail {
  transform-origin: 204px 186px;
}

.fy-anim-sail {
  animation: fy-sail-billow 4.8s ease-in-out infinite;
}

.ship-flag {
  transform-origin: 204px 44px;
}

.fy-anim-flag {
  animation: fy-flag-flutter 2.4s ease-in-out infinite;
}

.ship-wake {
  transform-origin: 120px 240px;
}

.fy-anim-wake {
  animation: fy-wake-pulse 3.2s ease-in-out infinite;
}

@media (max-width: 640px) {
  .ship-cruise-wrapper {
    width: min(295px, 82vw);
  }
}
</style>
