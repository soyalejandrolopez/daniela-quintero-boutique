<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()

function goHome() {
  clearError({ redirect: '/' })
}
</script>

<template>
  <div class="err-page">
    <div class="err-card pop-in">
      <span class="err-emoji" aria-hidden="true">🌷</span>
      <span class="eyebrow" style="justify-content: center">Daniela Quintero Boutique</span>
      <h1>{{ error.statusCode || 500 }}</h1>
      <p>
        {{ error.statusCode === 404 ? 'Ups, esta página no existe o el producto ya no está disponible.' : 'Algo salió mal. Intenta de nuevo en unos minutos.' }}
      </p>
      <div class="err-actions">
        <button class="btn btn--gold btn--lg" @click="goHome">Volver al inicio</button>
        <NuxtLink to="/productos" class="btn btn--outline btn--lg">Ver catálogo</NuxtLink>
      </div>
    </div>
  </div>
</template>

<style scoped>
.err-page {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 24px;
  background:
    radial-gradient(700px 400px at 80% 0%, rgba(201, 134, 134, 0.18), transparent 60%),
    var(--bg);
}
.err-card {
  text-align: center;
  max-width: 480px;
  padding: 54px 40px;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
}
.err-emoji {
  display: block;
  font-size: 60px;
  margin-bottom: 12px;
}
.err-card h1 {
  font-size: 84px;
  line-height: 1;
  color: var(--rose-deep);
  margin-bottom: 8px;
}
.err-card p {
  margin-bottom: 28px;
}
.err-actions {
  display: flex;
  justify-content: center;
  gap: 12px;
  flex-wrap: wrap;
}
</style>
