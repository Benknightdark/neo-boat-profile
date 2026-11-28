<template>
  <footer class="site-footer">
    <!-- 細緻分隔海浪線條 -->
    <svg class="footer-wave-divider" viewBox="0 0 600 18" aria-hidden="true">
      <path
        d="M0 9 Q 25 2, 50 9 T 100 9 T 150 9 T 200 9 T 250 9 T 300 9 T 350 9 T 400 9 T 450 9 T 500 9 T 550 9 T 600 9"
        fill="none"
        stroke="#3D6E8C"
        stroke-width="1.6"
        opacity="0.45"
      />
    </svg>

    <div class="footer-content">
      <div class="footer-brand">
        <Anchor :size="16" class="footer-anchor-icon" />
        <span class="footer-title">Forever Young 夢想啟航</span>
      </div>

      <p class="footer-privacy">
        照片僅於您的瀏覽器本機進行裁切與繪圖合成，絕不會上傳至任何外部伺服器。
      </p>

      <p class="footer-copy">© 2026 Forever Young 夢想啟航 · 南部艦隊 / 雲嘉艦隊 / 中部艦隊</p>
    </div>
  </footer>
</template>

<script setup lang="ts">
import { Anchor } from 'lucide-vue-next';
</script>

<style scoped>
.site-footer {
  padding: 1.5rem 1.25rem 2.75rem;
  text-align: center;
  color: var(--color-ink-muted);
}

.footer-wave-divider {
  width: min(380px, 85vw);
  height: 16px;
  margin: 0 auto 1.35rem;
}

.footer-content {
  max-width: 640px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.45rem;
}

.footer-brand {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  color: var(--color-ink-navy);
  font-family: var(--font-serif);
  font-weight: 700;
  font-size: 1rem;
}

.footer-anchor-icon {
  color: var(--color-sunset-coral-dark);
}

.footer-privacy {
  font-size: 0.84rem;
}

.footer-copy {
  font-family: var(--font-mono);
  font-size: 0.74rem;
  letter-spacing: 0.04em;
  opacity: 0.8;
}
</style>
