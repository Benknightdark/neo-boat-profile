<template>
  <div class="app-shell">
    <TheHeroOcean />
    <CrewCardStudio />
    <TheSiteFooter />
  </div>
</template>

<script setup lang="ts">
import CrewCardStudio from '@/components/CrewCardStudio.vue';
import TheHeroOcean from '@/components/TheHeroOcean.vue';
import TheSiteFooter from '@/components/TheSiteFooter.vue';
</script>

<style scoped>
.app-shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}
</style>
