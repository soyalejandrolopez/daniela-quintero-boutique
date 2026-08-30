<script setup lang="ts">
const { items, isOpen, count, total, close, setQty, remove, clear } = useCart()

const route = useRoute()
watch(
  () => route.fullPath,
  () => close()
)

function goCheckout() {
  close()
  navigateTo('/carrito')
}
</script>

<template>
  <Teleport to="body">
    <div class="drawer-root" :class="{ open: isOpen }">
      <Transition name="fade">
        <div v-if="isOpen" class="overlay" aria-hidden="true" @click="close" />
      </Transition>

      <Transition name="panel">
        <aside v-if="isOpen" class="panel" role="dialog" aria-label="Carrito de compras">
          <header class="panel-head">
            <h3>
              Tu carrito
              <span class="count-chip">{{ count }}</span>
            </h3>
            <button class="icon-close" aria-label="Cerrar carrito" @click="close">✕</button>
          </header>

          <div v-if="items.length" class="panel-body">
            <div v-for="it in items" :key="it.slug" class="row">
              <NuxtLink :to="`/producto/${it.slug}`" class="row-img">
                <ProductImage :product="it" />
              </NuxtLink>
              <div class="row-info">
                <NuxtLink :to="`/producto/${it.slug}`" class="row-name">{{ it.name }}</NuxtLink>
                <span v-if="it.size" class="row-size">{{ it.size }}</span>
                <div class="row-ctrl">
                  <button class="qty-btn" aria-label="Disminuir cantidad" @click="setQty(it.slug, it.qty - 1)">−</button>
                  <span class="qty">{{ it.qty }}</span>
                  <button class="qty-btn" aria-label="Aumentar cantidad" @click="setQty(it.slug, it.qty + 1)">+</button>
                </div>
              </div>
              <div class="row-right">
                <span class="row-price">{{ formatCOP(it.price * it.qty) }}</span>
                <button class="row-remove" @click="remove(it.slug)">Eliminar</button>
              </div>
            </div>
          </div>

          <div v-else class="panel-empty">
            <span class="empty-emoji">🛍️</span>
            <p>Tu carrito está vacío</p>
            <NuxtLink to="/productos" class="btn btn--gold btn--sm" @click="close">Ver catálogo</NuxtLink>
          </div>

          <footer v-if="items.length" class="panel-foot">
            <div class="subtotal">
              <span>Subtotal</span>
              <strong>{{ formatCOP(total) }}</strong>
            </div>
            <p class="wa-note">💬 El pago y envío se coordinan por WhatsApp al finalizar.</p>
            <button class="btn btn--wa btn--lg w100" @click="goCheckout">
              Finalizar pedido
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </button>
            <button class="btn btn--ghost btn--sm w100" @click="clear">Vaciar carrito</button>
          </footer>
        </aside>
      </Transition>
    </div>
  </Teleport>
</template>

<style scoped>
.drawer-root {
  position: fixed;
  inset: 0;
  z-index: 90;
  pointer-events: none;
}
.overlay {
  position: absolute;
  inset: 0;
  background: rgba(43, 33, 28, 0.42);
  backdrop-filter: blur(3px);
  pointer-events: auto;
}
.panel {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  width: min(430px, 100vw);
  display: flex;
  flex-direction: column;
  background: var(--bg);
  box-shadow: -18px 0 50px rgba(43, 33, 28, 0.2);
  pointer-events: auto;
}
.panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 22px 24px;
  border-bottom: 1px solid var(--line);
}
.panel-head h3 {
  font-size: 23px;
  display: flex;
  align-items: center;
  gap: 10px;
}
.count-chip {
  display: inline-grid;
  place-items: center;
  min-width: 26px;
  height: 26px;
  padding-inline: 7px;
  border-radius: 999px;
  background: var(--rose-soft);
  color: var(--rose-deep);
  font-family: var(--font-sans);
  font-size: 13px;
  font-weight: 700;
}
.icon-close {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  border: 1.5px solid var(--line);
  background: var(--surface);
  font-size: 14px;
  transition: transform 0.2s var(--ease), border-color 0.2s;
}
.icon-close:hover {
  transform: rotate(90deg);
  border-color: var(--rose);
}

.panel-body {
  flex: 1;
  overflow-y: auto;
  padding: 8px 24px;
}
.row {
  display: flex;
  gap: 14px;
  padding: 18px 0;
  border-bottom: 1px solid var(--line);
}
.row-img {
  width: 74px;
  height: 74px;
  flex-shrink: 0;
  border-radius: var(--radius-sm);
  overflow: hidden;
}
.row-info {
  flex: 1;
  min-width: 0;
}
.row-name {
  display: block;
  font-weight: 600;
  font-size: 14.5px;
  line-height: 1.35;
}
.row-name:hover {
  color: var(--rose-deep);
}
.row-size {
  font-size: 12px;
  color: var(--ink-faint);
}
.row-ctrl {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  margin-top: 10px;
  border: 1.5px solid var(--line);
  border-radius: 999px;
  background: var(--surface);
}
.qty-btn {
  width: 28px;
  height: 28px;
  border: none;
  background: transparent;
  font-size: 16px;
  color: var(--ink);
  border-radius: 50%;
  transition: background 0.15s;
}
.qty-btn:hover {
  background: var(--rose-soft);
}
.qty {
  min-width: 22px;
  text-align: center;
  font-size: 14px;
  font-weight: 600;
}
.row-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  justify-content: space-between;
  gap: 8px;
}
.row-price {
  font-weight: 700;
  font-size: 14.5px;
  white-space: nowrap;
}
.row-remove {
  border: none;
  background: transparent;
  font-size: 12px;
  color: var(--ink-faint);
  text-decoration: underline;
  transition: color 0.15s;
}
.row-remove:hover {
  color: var(--rose-deep);
}

.panel-empty {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
  padding: 40px 24px;
  text-align: center;
}
.empty-emoji {
  font-size: 58px;
  animation: floaty 4s ease-in-out infinite;
}
.panel-empty p {
  font-family: var(--font-serif);
  font-size: 20px;
}

.panel-foot {
  padding: 20px 24px 24px;
  border-top: 1px solid var(--line);
  background: var(--surface);
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.subtotal {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 15px;
}
.subtotal strong {
  font-family: var(--font-serif);
  font-size: 22px;
}
.wa-note {
  font-size: 12.5px;
  color: var(--ink-soft);
  margin-bottom: 4px;
}
.w100 {
  width: 100%;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
.panel-enter-active {
  transition: transform 0.35s var(--ease);
}
.panel-leave-active {
  transition: transform 0.25s var(--ease);
}
.panel-enter-from,
.panel-leave-to {
  transform: translateX(100%);
}
</style>
