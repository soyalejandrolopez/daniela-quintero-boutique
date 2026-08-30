<script setup lang="ts">
import type { Order } from '~/types'

definePageMeta({ middleware: 'admin-auth' })

const requestFetch = useRequestFetch()
const { data: stats, pending, refresh } = await useAsyncData('admin-stats', () =>
  requestFetch<{
    products: { total: number; active: number }
    orders: Record<string, number>
    revenue: number
    recent: Array<Omit<Order, 'items'> & { items: Order['items'] }>
  }>('/api/admin/stats')
)

const cards = computed(() => [
  {
    label: 'Productos activos',
    value: stats.value ? `${stats.value.products.active} / ${stats.value.products.total}` : '—',
    icon: '📦',
    tint: 'var(--rose-soft)',
  },
  {
    label: 'Pedidos nuevos',
    value: stats.value?.orders.nuevo ?? '—',
    icon: '🆕',
    tint: 'var(--gold-soft)',
  },
  {
    label: 'Pedidos totales',
    value: stats.value?.orders.total ?? '—',
    icon: '🧾',
    tint: 'var(--rose-faint)',
  },
  {
    label: 'Ingresos (COP)',
    value: stats.value ? formatCOP(stats.value.revenue) : '—',
    icon: '💰',
    tint: '#e3efe6',
  },
])

useHead({ title: 'Resumen — Panel admin' })
</script>

<template>
  <AdminShell title="Resumen">
    <div v-if="pending && !stats" class="grid" style="grid-template-columns: repeat(4, 1fr)">
      <div v-for="i in 4" :key="i" class="skel" />
    </div>

    <template v-else-if="stats">
      <div class="stat-grid">
        <div v-for="c in cards" :key="c.label" class="stat-card pop-in">
          <div class="s-icon" :style="{ background: c.tint }">{{ c.icon }}</div>
          <div>
            <span class="s-value">{{ c.value }}</span>
            <span class="s-label">{{ c.label }}</span>
          </div>
        </div>
      </div>

      <div class="dash-grid">
        <div class="panel">
          <div class="panel-head">
            <h3>Pedidos recientes</h3>
            <NuxtLink to="/admin/pedidos" class="panel-link">Ver todos →</NuxtLink>
          </div>
          <div v-if="stats.recent.length" class="mini-table">
            <div v-for="o in stats.recent" :key="o.id" class="mini-row">
              <div class="mini-id">#{{ o.id }}</div>
              <div class="mini-info">
                <strong>{{ o.customer_name }}</strong>
                <span>{{ formatDate(o.created_at) }} · {{ o.items.length }} producto{{ o.items.length === 1 ? '' : 's' }}</span>
              </div>
              <span class="mini-total">{{ formatCOP(o.total) }}</span>
              <span class="badge" :style="{ background: ORDER_STATUS_COLORS[o.status] + '22', color: ORDER_STATUS_COLORS[o.status] }">
                {{ ORDER_STATUS_LABELS[o.status] || o.status }}
              </span>
            </div>
          </div>
          <p v-else class="panel-empty">Aún no hay pedidos. Cuando un cliente finalice su compra por WhatsApp, aparecerá aquí.</p>
        </div>

        <div class="panel">
          <div class="panel-head">
            <h3>Accesos rápidos</h3>
          </div>
          <div class="quick-grid">
            <NuxtLink to="/admin/productos/nuevo" class="quick">
              <span class="q-icon">➕</span>
              <div><strong>Nuevo producto</strong><span>Agrega un artículo al catálogo</span></div>
            </NuxtLink>
            <NuxtLink to="/admin/productos" class="quick">
              <span class="q-icon">📦</span>
              <div><strong>Gestionar productos</strong><span>Edita precios, fotos y estado</span></div>
            </NuxtLink>
            <NuxtLink to="/admin/pedidos" class="quick">
              <span class="q-icon">🧾</span>
              <div><strong>Pedidos</strong><span>Actualiza el estado de los pedidos</span></div>
            </NuxtLink>
            <NuxtLink to="/admin/ajustes" class="quick">
              <span class="q-icon">⚙️</span>
              <div><strong>Ajustes</strong><span>Número de WhatsApp y contraseña</span></div>
            </NuxtLink>
          </div>
        </div>
      </div>
    </template>
  </AdminShell>
</template>

<style scoped>
.skel {
  height: 120px;
  border-radius: var(--radius);
  background: linear-gradient(90deg, #eee5de 25%, #f7f1eb 50%, #eee5de 75%);
  background-size: 400px 100%;
  animation: shimmer 1.3s infinite linear;
}

.stat-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 18px;
  margin-bottom: 26px;
}
.stat-card {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 22px;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
}
.s-icon {
  display: grid;
  place-items: center;
  width: 52px;
  height: 52px;
  border-radius: 16px;
  font-size: 24px;
}
.s-value {
  display: block;
  font-family: var(--font-serif);
  font-size: 24px;
  font-weight: 700;
  line-height: 1.1;
}
.s-label {
  font-size: 12.5px;
  color: var(--ink-faint);
}

.dash-grid {
  display: grid;
  grid-template-columns: 1.4fr 1fr;
  gap: 22px;
  align-items: start;
}
.panel {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  padding: 22px;
  box-shadow: var(--shadow);
}
.panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}
.panel-head h3 {
  font-size: 20px;
}
.panel-link {
  font-size: 13.5px;
  color: var(--rose-deep);
  font-weight: 600;
}
.mini-row {
  display: grid;
  grid-template-columns: auto 1fr auto auto;
  gap: 14px;
  align-items: center;
  padding: 13px 0;
  border-top: 1px solid var(--line);
}
.mini-id {
  font-weight: 700;
  font-size: 14px;
  color: var(--ink-faint);
}
.mini-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.mini-info strong {
  font-size: 14.5px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.mini-info span {
  font-size: 12.5px;
  color: var(--ink-faint);
}
.mini-total {
  font-weight: 700;
  font-size: 14px;
  white-space: nowrap;
}
.panel-empty {
  font-size: 14px;
  padding: 12px 0;
}

.quick-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}
.quick {
  display: flex;
  gap: 12px;
  align-items: flex-start;
  padding: 16px;
  border: 1px solid var(--line);
  border-radius: var(--radius-sm);
  transition: transform 0.25s var(--ease), border-color 0.25s, box-shadow 0.25s;
}
.quick:hover {
  transform: translateY(-3px);
  border-color: var(--rose);
  box-shadow: var(--shadow);
}
.q-icon {
  font-size: 22px;
}
.quick strong {
  display: block;
  font-size: 14px;
}
.quick span {
  font-size: 12.5px;
  color: var(--ink-faint);
}

@media (max-width: 1100px) {
  .stat-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .dash-grid {
    grid-template-columns: 1fr;
  }
}
@media (max-width: 560px) {
  .quick-grid {
    grid-template-columns: 1fr;
  }
}
</style>
