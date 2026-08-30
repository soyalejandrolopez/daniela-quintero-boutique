<script setup lang="ts">
import type { Product } from '~/types'

definePageMeta({ middleware: 'admin-auth' })

const { push } = useToast()

const search = ref('')
const category = ref('')

const requestFetch = useRequestFetch()
const { data: result, pending, refresh } = await useAsyncData<{ items: Product[] }>(
  'admin-products',
  () =>
    requestFetch('/api/admin/products', {
      query: { q: search.value || undefined, category: category.value || undefined },
    }),
  { watch: [search, category] }
)

async function toggleField(p: Product, field: 'active' | 'featured') {
  await $fetch(`/api/admin/products/${p.id}`, {
    method: 'PUT',
    body: { [field]: !p[field] },
  })
  await refresh()
}

async function remove(p: Product) {
  if (!confirm(`¿Eliminar "${p.name}"? Esta acción no se puede deshacer.`)) return
  await $fetch(`/api/admin/products/${p.id}`, { method: 'DELETE' })
  push('Producto eliminado', '🗑️')
  await refresh()
}

useHead({ title: 'Productos — Panel admin' })
</script>

<template>
  <AdminShell title="Productos">
    <div class="toolbar">
      <div class="search">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
        <input v-model="search" type="search" placeholder="Buscar por nombre o línea…" />
      </div>
      <select v-model="category" class="select" style="max-width: 220px">
        <option value="">Todas las categorías</option>
        <option value="belleza">💄 Belleza</option>
        <option value="hogar">🧺 Hogar</option>
        <option value="cuidado-personal">🧖‍♀️ Cuidado Personal</option>
      </select>
      <NuxtLink to="/admin/productos/nuevo" class="btn btn--gold">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14" /></svg>
        Nuevo producto
      </NuxtLink>
    </div>

    <div v-if="pending && !result" class="panel">
      <div v-for="i in 5" :key="i" class="row-skel" />
    </div>

    <div v-else class="table-card">
      <table class="table">
        <thead>
          <tr>
            <th>Producto</th>
            <th>Categoría</th>
            <th>Precio</th>
            <th>Activo</th>
            <th>Destacado</th>
            <th style="text-align: right">Acciones</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="p in result?.items" :key="p.id">
            <td>
              <div class="p-cell">
                <div class="p-thumb"><ProductImage :product="p" /></div>
                <div>
                  <strong>{{ p.name }}</strong>
                  <span class="p-line">{{ p.line || '—' }} · {{ p.size || '—' }}</span>
                </div>
              </div>
            </td>
            <td>
              <span class="badge" style="background: var(--rose-faint); color: var(--rose-deep)">
                {{ CATEGORY_EMOJI[p.category] }} {{ CATEGORY_LABELS[p.category] || p.category }}
              </span>
            </td>
            <td class="price">{{ formatCOP(p.price) }}</td>
            <td>
              <button class="switch" :class="{ on: p.active }" role="switch" :aria-checked="p.active" @click="toggleField(p, 'active')">
                <span />
              </button>
            </td>
            <td>
              <button class="star" :class="{ on: p.featured }" :aria-label="`Destacar ${p.name}`" @click="toggleField(p, 'featured')">
                {{ p.featured ? '⭐' : '☆' }}
              </button>
            </td>
            <td>
              <div class="actions">
                <NuxtLink :to="`/admin/productos/editar/${p.id}`" class="btn btn--outline btn--sm">Editar</NuxtLink>
                <button class="btn btn--ghost btn--sm danger" @click="remove(p)">Eliminar</button>
              </div>
            </td>
          </tr>
          <tr v-if="result?.items.length === 0">
            <td colspan="6" class="none">No hay productos que coincidan con la búsqueda.</td>
          </tr>
        </tbody>
      </table>
    </div>
  </AdminShell>
</template>

<style scoped>
.toolbar {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
  margin-bottom: 22px;
}
.search {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: 1;
  min-width: 220px;
  padding: 11px 16px;
  border: 1.5px solid var(--line);
  border-radius: 999px;
  background: var(--surface);
  color: var(--ink-faint);
}
.search input {
  flex: 1;
  border: none;
  outline: none;
  background: transparent;
  font-size: 14.5px;
  color: var(--ink);
}

.table-card {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  overflow-x: auto;
  box-shadow: var(--shadow);
}
.table {
  width: 100%;
  border-collapse: collapse;
  min-width: 780px;
}
.table th {
  text-align: left;
  padding: 14px 18px;
  font-size: 11.5px;
  font-weight: 600;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--ink-faint);
  border-bottom: 1px solid var(--line);
  background: var(--bg-alt);
}
.table td {
  padding: 14px 18px;
  border-bottom: 1px solid var(--line);
  font-size: 14px;
  vertical-align: middle;
}
.table tr:last-child td {
  border-bottom: none;
}
.table tbody tr {
  transition: background 0.15s;
}
.table tbody tr:hover {
  background: var(--rose-faint);
}
.p-cell {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 220px;
}
.p-cell strong {
  display: block;
  font-size: 14.5px;
  line-height: 1.3;
}
.p-line {
  font-size: 12px;
  color: var(--ink-faint);
}
.p-thumb {
  width: 46px;
  height: 46px;
  border-radius: 10px;
  overflow: hidden;
  flex-shrink: 0;
  border: 1px solid var(--line);
}
.price {
  font-weight: 700;
  white-space: nowrap;
}

.switch {
  width: 42px;
  height: 24px;
  border-radius: 999px;
  background: #ddd2ca;
  border: none;
  position: relative;
  transition: background 0.2s;
}
.switch span {
  position: absolute;
  top: 3px;
  left: 3px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);
  transition: transform 0.2s var(--ease);
}
.switch.on {
  background: var(--rose-deep);
}
.switch.on span {
  transform: translateX(18px);
}

.star {
  border: none;
  background: transparent;
  font-size: 20px;
  transition: transform 0.15s var(--ease);
}
.star:hover {
  transform: scale(1.2);
}
.star.on {
  filter: drop-shadow(0 2px 5px rgba(185, 138, 78, 0.5));
}

.actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}
.danger {
  color: #b03a3a;
}
.none {
  text-align: center;
  color: var(--ink-faint);
  padding: 34px;
}

.row-skel {
  height: 62px;
  margin: 0 18px;
  border-radius: 10px;
  background: linear-gradient(90deg, #eee5de 25%, #f7f1eb 50%, #eee5de 75%);
  background-size: 400px 100%;
  animation: shimmer 1.3s infinite linear;
}
</style>
