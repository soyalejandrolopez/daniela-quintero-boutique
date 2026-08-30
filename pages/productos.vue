<script setup lang="ts">
import type { Category, Product } from '~/types'

const route = useRoute()
const router = useRouter()

const filters = reactive({
  categoria: (route.query.categoria as string) || '',
  line: (route.query.linea as string) || '',
  sort: (route.query.orden as string) || '',
  q: (route.query.q as string) || '',
})

const { data: categories } = await useAsyncData<Category[]>('shop-categories', () =>
  $fetch('/api/categories')
)

const { data: result, pending, refresh } = await useAsyncData<{ items: Product[]; total: number }>(
  'products-list',
  () =>
    $fetch('/api/products', {
      query: {
        category: filters.categoria || undefined,
        line: filters.line || undefined,
        sort: filters.sort || undefined,
        q: filters.q || undefined,
        limit: 100,
      },
    }),
  { watch: [() => filters.categoria, () => filters.line, () => filters.sort, () => filters.q] }
)

const selectedCategory = computed(() => {
  if (!filters.categoria) return null
  return categories.value?.find((c) => c.slug === filters.categoria) || null
})

const searchInput = ref(filters.q)
let timer: ReturnType<typeof setTimeout> | undefined
function onSearch() {
  clearTimeout(timer)
  timer = setTimeout(() => {
    filters.q = searchInput.value.trim()
  }, 350)
}

function setCategory(slug: string) {
  filters.categoria = slug
  filters.line = ''
}
function setLine(line: string) {
  filters.line = filters.line === line ? '' : line
}

function syncUrl() {
  const query: Record<string, string> = {}
  if (filters.categoria) query.categoria = filters.categoria
  if (filters.line) query.linea = filters.line
  if (filters.sort) query.orden = filters.sort
  if (filters.q) query.q = filters.q
  router.replace({ query })
}
watch(
  () => ({ ...filters }),
  () => syncUrl(),
  { deep: true }
)

const sortOptions = [
  { value: '', label: 'Relevancia' },
  { value: 'price_asc', label: 'Precio: menor a mayor' },
  { value: 'price_desc', label: 'Precio: mayor a menor' },
  { value: 'name', label: 'Nombre A–Z' },
  { value: 'newest', label: 'Más recientes' },
]

useHead({
  title: computed(() =>
    selectedCategory.value
      ? `${selectedCategory.value.name} — Daniela Quintero Boutique`
      : 'Tienda — Daniela Quintero Boutique'
  ),
})
</script>

<template>
  <div>
    <!-- Cabecera -->
    <section class="shop-hero">
      <div class="container">
        <span class="eyebrow">{{ selectedCategory ? selectedCategory.emoji + ' ' + selectedCategory.name : 'Catálogo 2026' }}</span>
        <h1>{{ selectedCategory ? `${selectedCategory.emoji} ${selectedCategory.name}` : 'Nuestro catálogo' }}</h1>
        <p v-if="selectedCategory">{{ selectedCategory.blurb }}</p>
        <p v-else>Explora los {{ result?.total ?? 66 }} productos del catálogo, filtra por categoría y encuentra tu favorito.</p>
      </div>
    </section>

    <section class="section" style="padding-top: 48px">
      <div class="container shop-layout">
        <!-- Filtros -->
        <aside class="filters">
          <div class="filter-block">
            <h4>Categorías</h4>
            <button
              class="chip"
              :class="{ active: filters.categoria === '' }"
              @click="setCategory('')"
            >
              ✨ Todas
            </button>
            <button
              v-for="cat in categories"
              :key="cat.slug"
              class="chip"
              :class="{ active: filters.categoria === cat.slug }"
              @click="setCategory(cat.slug)"
            >
              {{ cat.emoji }} {{ cat.name }}
              <span class="chip-count">{{ cat.count }}</span>
            </button>
          </div>

          <div v-if="selectedCategory && selectedCategory.lines.length" class="filter-block">
            <h4>Líneas</h4>
            <button
              v-for="l in selectedCategory.lines"
              :key="l"
              class="chip chip--line"
              :class="{ active: filters.line === l }"
              @click="setLine(l)"
            >
              {{ l }}
            </button>
          </div>

          <div class="filter-block">
            <h4>Ordenar por</h4>
            <select v-model="filters.sort" class="select">
              <option v-for="o in sortOptions" :key="o.value" :value="o.value">{{ o.label }}</option>
            </select>
          </div>

          <div class="filter-clear" v-if="filters.categoria || filters.line || filters.q">
            <button class="btn btn--ghost btn--sm" @click="filters.categoria = ''; filters.line = ''; filters.q = ''; searchInput = ''">
              Limpiar filtros
            </button>
          </div>
        </aside>

        <!-- Grid -->
        <div class="shop-main">
          <div class="shop-toolbar">
            <p class="result-count">
              {{ pending ? 'Buscando…' : `${result?.total ?? 0} producto${(result?.total ?? 0) === 1 ? '' : 's'}` }}
            </p>
            <div class="search">
              <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
              <input
                v-model="searchInput"
                type="search"
                placeholder="Buscar producto…"
                aria-label="Buscar producto"
                @input="onSearch"
              />
            </div>
          </div>

          <div v-if="pending && !result" class="skeleton-grid">
            <div v-for="i in 6" :key="i" class="skeleton-card" />
          </div>

          <div v-else-if="result && result.items.length" class="grid grid--products">
            <ProductCard v-for="(p, i) in result.items" :key="p.id" :product="p" :index="i" />
          </div>

          <div v-else class="empty">
            <span class="empty-emoji">🔍</span>
            <h3>No encontramos productos</h3>
            <p>Prueba con otra búsqueda o limpia los filtros.</p>
            <button class="btn btn--gold" @click="filters.categoria = ''; filters.line = ''; filters.q = ''; searchInput = ''">
              Ver todo el catálogo
            </button>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.shop-hero {
  padding: 64px 0 40px;
  background:
    radial-gradient(700px 320px at 90% 0%, rgba(201, 134, 134, 0.18), transparent 60%),
    var(--bg);
  border-bottom: 1px solid var(--line);
}
.shop-hero h1 {
  font-size: clamp(34px, 4.6vw, 52px);
  margin-bottom: 10px;
}
.shop-hero p {
  max-width: 560px;
  font-size: 16px;
}

.shop-layout {
  display: grid;
  grid-template-columns: 250px 1fr;
  gap: 42px;
  align-items: start;
}

.filters {
  position: sticky;
  top: 100px;
  display: flex;
  flex-direction: column;
  gap: 28px;
}
.filter-block h4 {
  font-family: var(--font-sans);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--ink-faint);
  margin-bottom: 12px;
}
.chip {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding: 10px 14px;
  margin-bottom: 6px;
  border: 1.5px solid var(--line);
  border-radius: var(--radius-sm);
  background: var(--surface);
  font-size: 14px;
  color: var(--ink-soft);
  text-align: left;
  transition: all 0.2s var(--ease);
}
.chip:hover {
  border-color: var(--rose);
  color: var(--ink);
}
.chip.active {
  background: var(--rose-soft);
  border-color: var(--rose);
  color: var(--rose-deep);
  font-weight: 600;
}
.chip--line {
  justify-content: flex-start;
  font-size: 13px;
}
.chip-count {
  font-size: 11.5px;
  color: var(--ink-faint);
}
.chip.active .chip-count {
  color: var(--rose-deep);
}

.shop-main {
  min-width: 0;
}
.shop-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  flex-wrap: wrap;
  margin-bottom: 26px;
}
.result-count {
  font-size: 14px;
}
.search {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 260px;
  padding: 10px 16px;
  border: 1.5px solid var(--line);
  border-radius: 999px;
  background: var(--surface);
  color: var(--ink-faint);
  transition: border-color 0.2s, box-shadow 0.2s;
}
.search:focus-within {
  border-color: var(--rose);
  box-shadow: 0 0 0 4px rgba(201, 134, 134, 0.14);
}
.search input {
  flex: 1;
  border: none;
  outline: none;
  background: transparent;
  font-size: 14.5px;
  color: var(--ink);
}

.skeleton-card {
  aspect-ratio: 3 / 4;
  border-radius: var(--radius);
  background: linear-gradient(90deg, #f0e8e2 25%, #f8f2ed 50%, #f0e8e2 75%);
  background-size: 400px 100%;
  animation: shimmer 1.3s infinite linear;
}

.empty {
  text-align: center;
  padding: 70px 20px;
}
.empty-emoji {
  font-size: 56px;
}
.empty h3 {
  font-size: 24px;
  margin: 14px 0 8px;
}
.empty p {
  margin-bottom: 22px;
}

@media (max-width: 900px) {
  .shop-layout {
    grid-template-columns: 1fr;
    gap: 28px;
  }
  .filters {
    position: static;
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 18px;
  }
}
@media (max-width: 560px) {
  .filters {
    grid-template-columns: 1fr;
  }
}
</style>
