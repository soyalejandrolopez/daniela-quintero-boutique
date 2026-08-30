<script setup lang="ts">
import type { Product } from '~/types'

const route = useRoute()
const { settings, waLink } = useStoreSettings()
const { add } = useCart()
const { push } = useToast()

const qty = ref(1)

const { data: product, pending, error } = await useAsyncData(`product-${route.params.slug}`, () =>
  $fetch<Product>(`/api/products/${route.params.slug}`)
)

if (error.value) {
  // Solo se trata como 404 si la API lo marcó así; el resto son errores reales
  // (p. ej. fallo de D1) que no deben ocultarse como "no encontrado".
  throw createError({
    statusCode: error.value.statusCode === 404 ? 404 : 500,
    statusMessage:
      error.value.statusCode === 404 ? 'Producto no encontrado' : 'Error al cargar el producto',
    fatal: true,
  })
}

const { data: related } = await useAsyncData(
  `related-${route.params.slug}`,
  async () => {
    const p = product.value
    if (!p) return { items: [] as Product[] }
    const res = await $fetch<{ items: Product[] }>('/api/products', {
      query: { category: p.category, limit: 5 },
    })
    return { items: res.items.filter((x) => x.slug !== p.slug).slice(0, 4) }
  },
  { watch: [product] }
)

useHead({
  title: computed(() => (product.value ? `${product.value.name} — Daniela Quintero Boutique` : 'Producto')),
  meta: [{ name: 'description', content: computed(() => product.value?.description || '') }],
})

function onAdd() {
  if (!product.value) return
  add(product.value, qty.value)
  push(`${product.value.name} agregado al carrito`, '🛍️')
}

function buyWhatsApp() {
  if (!product.value) return
  const item = [{ ...product.value, qty: qty.value }]
  const message = buildOrderMessage(settings.value, { name: '', phone: '', city: '', note: '' }, item)
  window.open(waLink(settings.value.whatsappNumber, message), '_blank', 'noopener')
}

const features = [
  { icon: '💬', text: 'Pedido y asesoría por WhatsApp' },
  { icon: '📦', text: 'Envíos a todo el país' },
  { icon: '✅', text: '100% garantía de satisfacción' },
]
</script>

<template>
  <div v-if="pending && !product" class="container" style="padding-block: 90px">
    <div class="skeleton-card" style="height: 340px; max-width: 720px; margin-inline: auto" />
  </div>

  <section v-else-if="product" class="section" style="padding-top: 44px">
    <div class="container">
      <!-- Breadcrumb -->
      <nav class="crumbs" aria-label="Migas de pan">
        <NuxtLink to="/">Inicio</NuxtLink>
        <span>/</span>
        <NuxtLink to="/productos">Tienda</NuxtLink>
        <span>/</span>
        <NuxtLink :to="`/productos?categoria=${product.category}`">{{ CATEGORY_LABELS[product.category] || product.category }}</NuxtLink>
        <span>/</span>
        <em>{{ product.name }}</em>
      </nav>

      <div class="detail">
        <div class="detail-media">
          <ProductImage :product="product" class="media" eager />
        </div>

        <div class="detail-info">
          <span class="badge badge--rose">{{ product.line }}</span>
          <span v-if="product.featured" class="badge badge--gold" style="margin-left: 8px">✨ Destacado</span>

          <h1>{{ product.name }}</h1>
          <p v-if="product.size" class="d-size">{{ product.size }}</p>
          <p class="d-price">{{ formatCOP(product.price) }}</p>
          <p class="d-desc">{{ product.description }}</p>

          <div class="buy-row">
            <div class="qty-picker">
              <button aria-label="Disminuir cantidad" @click="qty = Math.max(1, qty - 1)">−</button>
              <span>{{ qty }}</span>
              <button aria-label="Aumentar cantidad" @click="qty = Math.min(99, qty + 1)">+</button>
            </div>
            <button class="btn btn--lg" @click="onAdd">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14" /></svg>
              Agregar al carrito
            </button>
          </div>

          <button class="btn btn--wa btn--lg w100" @click="buyWhatsApp">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" /></svg>
              Comprar por WhatsApp
            </button>

          <ul class="features">
            <li v-for="f in features" :key="f.text"><span>{{ f.icon }}</span>{{ f.text }}</li>
          </ul>
        </div>
      </div>

      <!-- Relacionados -->
      <div v-if="related?.items.length" class="related">
        <div class="section-head" style="margin-bottom: 26px">
          <div>
            <span class="eyebrow">También te puede gustar</span>
            <h2>Productos relacionados</h2>
          </div>
        </div>
        <div class="grid grid--products">
          <ProductCard v-for="(p, i) in related.items" :key="p.id" :product="p" :index="i" />
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.crumbs {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  font-size: 13.5px;
  color: var(--ink-faint);
  margin-bottom: 30px;
}
.crumbs a {
  transition: color 0.2s;
}
.crumbs a:hover {
  color: var(--rose-deep);
}
.crumbs em {
  font-style: normal;
  color: var(--ink);
  max-width: 300px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.detail {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 56px;
  align-items: start;
}
.detail-media {
  position: sticky;
  top: 100px;
  aspect-ratio: 1 / 1;
  border-radius: var(--radius-lg);
  overflow: hidden;
  border: 1px solid var(--line);
  box-shadow: var(--shadow);
}
.media {
  width: 100%;
  height: 100%;
}

.detail-info h1 {
  font-size: clamp(28px, 3.6vw, 40px);
  margin: 16px 0 8px;
}
.d-size {
  color: var(--ink-faint);
  font-size: 15px;
  margin-bottom: 14px;
}
.d-price {
  font-family: var(--font-serif);
  font-size: 34px;
  font-weight: 700;
  margin-bottom: 20px;
}
.d-desc {
  font-size: 15.5px;
  margin-bottom: 30px;
  max-width: 520px;
}

.buy-row {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
  margin-bottom: 14px;
}
.qty-picker {
  display: inline-flex;
  align-items: center;
  border: 1.5px solid var(--line);
  border-radius: 999px;
  background: var(--surface);
  overflow: hidden;
}
.qty-picker button {
  width: 46px;
  height: 50px;
  border: none;
  background: transparent;
  font-size: 20px;
  color: var(--ink);
  transition: background 0.15s;
}
.qty-picker button:hover {
  background: var(--rose-soft);
}
.qty-picker span {
  min-width: 40px;
  text-align: center;
  font-weight: 700;
  font-size: 17px;
}
.w100 {
  width: 100%;
  max-width: 520px;
}

.features {
  list-style: none;
  margin-top: 28px;
  padding-top: 24px;
  border-top: 1px solid var(--line);
  max-width: 520px;
}
.features li {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 7px 0;
  font-size: 14.5px;
  color: var(--ink-soft);
}
.features span {
  font-size: 18px;
}

.related {
  margin-top: 90px;
}

.skeleton-card {
  border-radius: var(--radius);
  background: linear-gradient(90deg, #f0e8e2 25%, #f8f2ed 50%, #f0e8e2 75%);
  background-size: 400px 100%;
  animation: shimmer 1.3s infinite linear;
}

@media (max-width: 900px) {
  .detail {
    grid-template-columns: 1fr;
    gap: 34px;
  }
  .detail-media {
    position: static;
  }
}
</style>
