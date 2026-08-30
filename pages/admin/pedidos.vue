<script setup lang="ts">
import type { Order } from '~/types'

definePageMeta({ middleware: 'admin-auth' })

const { push } = useToast()

const statusFilter = ref('')
const statuses = ['nuevo', 'en_proceso', 'enviado', 'entregado', 'cancelado']

const requestFetch = useRequestFetch()
const { data: result, pending, refresh } = await useAsyncData<{ items: Order[] }>(
  'admin-orders',
  () =>
    requestFetch('/api/admin/orders', {
      query: { status: statusFilter.value || undefined },
    }),
  { watch: [statusFilter] }
)

async function changeStatus(order: Order, event: Event) {
  const status = (event.target as HTMLSelectElement).value
  await $fetch(`/api/admin/orders/${order.id}`, { method: 'PATCH', body: { status } })
  order.status = status
  push('Estado actualizado', '✅')
}

useHead({ title: 'Pedidos — Panel admin' })
</script>

<template>
  <AdminShell title="Pedidos">
    <div class="chips">
      <button class="chip" :class="{ active: statusFilter === '' }" @click="statusFilter = ''">
        Todos
      </button>
      <button
        v-for="s in statuses"
        :key="s"
        class="chip"
        :class="{ active: statusFilter === s }"
        @click="statusFilter = s"
      >
        {{ ORDER_STATUS_LABELS[s] }}
      </button>
    </div>

    <div v-if="pending && !result" class="panel-skel" />

    <div v-else class="orders">
      <article v-for="o in result?.items" :key="o.id" class="order-card">
        <header class="o-head">
          <div class="o-id">
            <span class="o-num">#{{ o.id }}</span>
            <span class="o-date">{{ formatDate(o.created_at) }}</span>
          </div>
          <select
            class="select o-status"
            :style="{ borderColor: ORDER_STATUS_COLORS[o.status], color: ORDER_STATUS_COLORS[o.status], fontWeight: 600 }"
            @change="changeStatus(o, $event)"
          >
            <option v-for="s in statuses" :key="s" :value="s" :selected="o.status === s">
              {{ ORDER_STATUS_LABELS[s] }}
            </option>
          </select>
        </header>

        <div class="o-grid">
          <div class="o-customer">
            <h4>Cliente</h4>
            <strong>{{ o.customer_name }}</strong>
            <a :href="`tel:${o.customer_phone}`">{{ o.customer_phone }}</a>
            <span v-if="o.customer_city">{{ o.customer_city }}</span>
            <p v-if="o.customer_note" class="o-note">📝 {{ o.customer_note }}</p>
          </div>

          <div class="o-items">
            <h4>Productos</h4>
            <ul>
              <li v-for="it in o.items" :key="it.slug">
                <span>{{ it.emoji }}</span>
                <span class="i-name">{{ it.name }} <em v-if="it.size">({{ it.size }})</em></span>
                <span class="i-qty">×{{ it.qty }}</span>
                <span class="i-price">{{ formatCOP(it.price * it.qty) }}</span>
              </li>
            </ul>
          </div>

          <div class="o-total">
            <h4>Total</h4>
            <strong>{{ formatCOP(o.total) }}</strong>
            <a
              class="btn btn--wa btn--sm"
              :href="`https://wa.me/${String(o.customer_phone).replace(/\D/g, '')}`"
              target="_blank"
              rel="noopener"
            >
              Contactar
            </a>
          </div>
        </div>
      </article>

      <p v-if="!result?.items.length" class="none">No hay pedidos{{ statusFilter ? ` con estado "${ORDER_STATUS_LABELS[statusFilter]}"` : '' }}.</p>
    </div>
  </AdminShell>
</template>

<style scoped>
.chips {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 20px;
}
.chip {
  padding: 8px 16px;
  border: 1.5px solid var(--line);
  border-radius: 999px;
  background: var(--surface);
  font-size: 13.5px;
  color: var(--ink-soft);
  transition: all 0.2s var(--ease);
}
.chip:hover {
  border-color: var(--rose);
}
.chip.active {
  background: var(--ink);
  border-color: var(--ink);
  color: #fff;
}

.orders {
  display: flex;
  flex-direction: column;
  gap: 18px;
}
.order-card {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  overflow: hidden;
}
.o-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 16px 22px;
  background: var(--bg-alt);
  border-bottom: 1px solid var(--line);
}
.o-id {
  display: flex;
  align-items: baseline;
  gap: 12px;
}
.o-num {
  font-family: var(--font-serif);
  font-size: 19px;
  font-weight: 700;
}
.o-date {
  font-size: 12.5px;
  color: var(--ink-faint);
}
.o-status {
  width: auto;
  min-width: 140px;
  padding: 8px 12px;
}

.o-grid {
  display: grid;
  grid-template-columns: 1fr 1.6fr auto;
  gap: 26px;
  padding: 22px;
  align-items: start;
}
.o-grid h4 {
  font-family: var(--font-sans);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--ink-faint);
  margin-bottom: 10px;
}
.o-customer {
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.o-customer strong {
  font-size: 15.5px;
}
.o-customer a {
  color: var(--rose-deep);
  font-weight: 600;
}
.o-customer > span {
  color: var(--ink-soft);
  font-size: 13.5px;
}
.o-note {
  font-size: 13px;
  margin-top: 8px;
  background: var(--gold-soft);
  padding: 8px 12px;
  border-radius: 10px;
  color: #6b4d23;
}

.o-items ul {
  list-style: none;
}
.o-items li {
  display: grid;
  grid-template-columns: 24px 1fr auto auto;
  gap: 10px;
  align-items: center;
  padding: 5px 0;
  font-size: 13.5px;
}
.i-name em {
  font-style: normal;
  color: var(--ink-faint);
}
.i-qty {
  font-weight: 600;
}
.i-price {
  font-weight: 700;
  white-space: nowrap;
}

.o-total {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
}
.o-total strong {
  font-family: var(--font-serif);
  font-size: 24px;
  white-space: nowrap;
}

.none {
  text-align: center;
  color: var(--ink-faint);
  padding: 40px;
}
.panel-skel {
  height: 220px;
  border-radius: var(--radius);
  background: linear-gradient(90deg, #eee5de 25%, #f7f1eb 50%, #eee5de 75%);
  background-size: 400px 100%;
  animation: shimmer 1.3s infinite linear;
}

@media (max-width: 900px) {
  .o-grid {
    grid-template-columns: 1fr;
    gap: 18px;
  }
  .o-total {
    align-items: flex-start;
  }
}
</style>
