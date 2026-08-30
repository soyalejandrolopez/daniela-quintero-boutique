<script setup lang="ts">
import type { Product } from '~/types'

const props = defineProps<{ product: Product; index?: number }>()

const { add } = useCart()
const { push } = useToast()

function onAdd() {
  add(props.product)
  push(`${props.product.name} agregado al carrito`, '🛍️')
}
</script>

<template>
  <NuxtLink
    :to="`/producto/${product.slug}`"
    class="pcard fade-up"
    :style="{ animationDelay: `${(index || 0) * 55}ms` }"
  >
    <div class="pcard-media">
      <ProductImage :product="product" class="pcard-img" />
      <span v-if="product.featured" class="badge badge--gold pcard-badge">✨ Destacado</span>
    </div>
    <div class="pcard-body">
      <p class="pcard-line">{{ product.line }}</p>
      <h3 class="pcard-name">{{ product.name }}</h3>
      <p v-if="product.size" class="pcard-size">{{ product.size }}</p>
      <div class="pcard-foot">
        <span class="pcard-price">{{ formatCOP(product.price) }}</span>
        <button
          class="add-btn"
          :aria-label="`Agregar ${product.name} al carrito`"
          @click.prevent.stop="onAdd"
        >
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
            <path d="M12 5v14M5 12h14" />
          </svg>
          <span>Agregar</span>
        </button>
      </div>
    </div>
  </NuxtLink>
</template>

<style scoped>
.pcard {
  display: flex;
  flex-direction: column;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  overflow: hidden;
  transition: transform 0.35s var(--ease), box-shadow 0.35s var(--ease), border-color 0.35s;
}
.pcard:hover {
  transform: translateY(-6px);
  box-shadow: var(--shadow-lg);
  border-color: rgba(201, 134, 134, 0.4);
}

.pcard-media {
  position: relative;
  aspect-ratio: 1 / 1;
}
.pcard-img {
  width: 100%;
  height: 100%;
}
.pcard-badge {
  position: absolute;
  top: 14px;
  left: 14px;
  z-index: 2;
}

.pcard-body {
  display: flex;
  flex-direction: column;
  flex: 1;
  padding: 18px 20px 20px;
}
.pcard-line {
  font-size: 11.5px;
  font-weight: 600;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--rose-deep);
  margin-bottom: 6px;
}
.pcard-name {
  font-size: 18.5px;
  line-height: 1.3;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.pcard-size {
  font-size: 13px;
  color: var(--ink-faint);
  margin-top: 5px;
}
.pcard-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: auto;
  padding-top: 16px;
}
.pcard-price {
  font-family: var(--font-serif);
  font-size: 19px;
  font-weight: 700;
  color: var(--ink);
}
.add-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 9px 15px;
  border: none;
  border-radius: 999px;
  background: var(--ink);
  color: #fff;
  font-size: 13.5px;
  font-weight: 500;
  transition: transform 0.2s var(--ease), background 0.2s, box-shadow 0.2s;
}
.add-btn:hover {
  background: var(--rose-deep);
  transform: translateY(-1px);
  box-shadow: 0 8px 18px rgba(173, 95, 95, 0.35);
}
.add-btn:active {
  transform: scale(0.96);
}
</style>
