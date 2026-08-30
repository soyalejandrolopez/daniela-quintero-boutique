<script setup lang="ts">
import type { Product } from '~/types'

const props = withDefaults(
  defineProps<{
    product: Pick<Product, 'slug' | 'emoji' | 'gradient' | 'image' | 'name'>
    eager?: boolean
  }>(),
  { eager: false }
)

const src = ref('')
const failed = ref(false)

watchEffect(() => {
  if (failed.value) {
    src.value = ''
  } else if (props.product.image) {
    src.value = props.product.image
  } else {
    src.value = `/img/products/${props.product.slug}.svg`
  }
})

function onError() {
  if (props.product.image && src.value === props.product.image) {
    src.value = `/img/products/${props.product.slug}.svg`
  } else {
    failed.value = true
    src.value = ''
  }
}

const gradient = computed(() => {
  const g = props.product.gradient?.length ? props.product.gradient : ['#f7d9d3', '#fbece5']
  return `linear-gradient(135deg, ${g[0]}, ${g[1]})`
})
</script>

<template>
  <div class="pi" :style="{ background: gradient }" :aria-label="product.name">
    <img
      v-if="src"
      :src="src"
      :alt="product.name"
      :loading="eager ? 'eager' : 'lazy'"
      class="pi-img"
      @error="onError"
    />
    <span v-else class="pi-emoji">{{ product.emoji || '🛍️' }}</span>
  </div>
</template>

<style scoped>
.pi {
  position: relative;
  display: grid;
  place-items: center;
  overflow: hidden;
  width: 100%;
  height: 100%;
}
.pi-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.6s var(--ease);
}
.pi:hover .pi-img {
  transform: scale(1.07);
}
.pi-emoji {
  font-size: clamp(48px, 30%, 110px);
  line-height: 1;
  filter: drop-shadow(0 8px 18px rgba(43, 33, 28, 0.12));
}
</style>
