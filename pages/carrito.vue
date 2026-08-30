<script setup lang="ts">
import { buildOrderMessage, waLink } from '~/utils/whatsapp'

const { items, total, setQty, remove, clear } = useCart()
const { settings } = useStoreSettings()
const { push } = useToast()

const form = reactive({
  name: '',
  phone: '',
  city: '',
  note: '',
})
const submitting = ref(false)
const sent = ref(false)
const errorMsg = ref('')

async function submitOrder() {
  errorMsg.value = ''
  if (!form.name.trim()) {
    errorMsg.value = 'Por favor escribe tu nombre.'
    return
  }
  if (!form.phone.trim()) {
    errorMsg.value = 'Por favor escribe tu teléfono.'
    return
  }
  if (!items.value.length) return

  submitting.value = true

  // 1) Abre WhatsApp de forma SÍNCRONA (dentro del gesto del usuario) para
  //    que los bloqueadores de popups no bloqueen la pestaña.
  const message = buildOrderMessage(settings.value, { ...form }, items.value)
  window.open(waLink(settings.value.whatsappNumber, message), '_blank', 'noopener')

  // 2) Registra el pedido en el panel del administrador (best effort)
  try {
    await $fetch('/api/orders', {
      method: 'POST',
      body: {
        name: form.name,
        phone: form.phone,
        city: form.city,
        note: form.note,
        items: items.value.map((it) => ({ slug: it.slug, qty: it.qty })),
      },
    })
  } catch {
    /* Si falla el registro, el pedido ya fue enviado por WhatsApp */
  }

  submitting.value = false
  sent.value = true
  clear()
  push('¡Pedido enviado por WhatsApp! 💬')
}

useHead({ title: 'Carrito — Daniela Quintero Boutique' })
</script>

<template>
  <section class="section">
    <div class="container">
      <div class="section-head">
        <div>
          <span class="eyebrow">Checkout</span>
          <h1>Tu carrito</h1>
        </div>
        <p>Revisa tu pedido y deja tus datos: lo confirmamos por WhatsApp.</p>
      </div>

      <!-- Confirmación -->
      <div v-if="sent" class="sent-card pop-in">
        <span class="sent-emoji">🎉</span>
        <h2>¡Pedido enviado!</h2>
        <p>
          Abrimos WhatsApp con tu pedido listo. Solo presiona enviar y nos contactaremos para
          confirmar pago y envío.
        </p>
        <div class="sent-actions">
          <NuxtLink to="/productos" class="btn btn--gold">Seguir comprando</NuxtLink>
          <NuxtLink to="/" class="btn btn--ghost">Volver al inicio</NuxtLink>
        </div>
      </div>

      <div v-else-if="!items.length" class="empty-card">
        <span class="empty-emoji">🛒</span>
        <h2>Tu carrito está vacío</h2>
        <p>Explora el catálogo y agrega tus productos favoritos.</p>
        <NuxtLink to="/productos" class="btn btn--gold">Ir al catálogo</NuxtLink>
      </div>

      <div v-else class="cart-grid">
        <!-- Items -->
        <div class="cart-items form-card">
          <div v-for="it in items" :key="it.slug" class="c-item">
            <NuxtLink :to="`/producto/${it.slug}`" class="c-img">
              <ProductImage :product="it" />
            </NuxtLink>
            <div class="c-info">
              <NuxtLink :to="`/producto/${it.slug}`" class="c-name">{{ it.name }}</NuxtLink>
              <span v-if="it.size" class="c-size">{{ it.size }}</span>
              <div class="c-ctrl">
                <button class="qty-btn" aria-label="Disminuir" @click="setQty(it.slug, it.qty - 1)">−</button>
                <span class="qty">{{ it.qty }}</span>
                <button class="qty-btn" aria-label="Aumentar" @click="setQty(it.slug, it.qty + 1)">+</button>
                <button class="c-remove" @click="remove(it.slug)">Eliminar</button>
              </div>
            </div>
            <div class="c-price">{{ formatCOP(it.price * it.qty) }}</div>
          </div>

          <div class="cart-actions">
            <button class="btn btn--ghost btn--sm" @click="clear">Vaciar carrito</button>
            <NuxtLink to="/productos" class="btn btn--outline btn--sm">Seguir comprando</NuxtLink>
          </div>
        </div>

        <!-- Resumen + datos -->
        <div class="summary">
          <div class="form-card">
            <h3>Resumen</h3>
            <div class="sum-row">
              <span>Subtotal</span>
              <strong>{{ formatCOP(total) }}</strong>
            </div>
            <div class="sum-row sum-note">
              <span>Envío</span>
              <span>Se coordina por WhatsApp</span>
            </div>
            <div class="sum-total">
              <span>Total estimado</span>
              <strong>{{ formatCOP(total) }}</strong>
            </div>

            <div style="margin-top: 24px">
              <div class="field">
                <label for="c-name">Nombre *</label>
                <input id="c-name" v-model="form.name" class="input" placeholder="Tu nombre completo" />
              </div>
              <div class="field">
                <label for="c-phone">Teléfono *</label>
                <input id="c-phone" v-model="form.phone" class="input" type="tel" placeholder="Ej: 300 123 4567" />
              </div>
              <div class="field">
                <label for="c-city">Ciudad</label>
                <input id="c-city" v-model="form.city" class="input" placeholder="Tu ciudad" />
              </div>
              <div class="field">
                <label for="c-note">Nota para tu pedido</label>
                <textarea id="c-note" v-model="form.note" class="textarea" placeholder="¿Algún detalle, dirección o preferencia?" />
              </div>

              <p v-if="errorMsg" class="error">{{ errorMsg }}</p>

              <button class="btn btn--wa btn--lg w100" :disabled="submitting" @click="submitOrder">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" /></svg>
                {{ submitting ? 'Enviando…' : 'Finalizar pedido por WhatsApp' }}
              </button>
              <p class="wa-hint">Al finalizar se abrirá WhatsApp con tu pedido listo para enviar. No se realizan pagos en línea.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.cart-grid {
  display: grid;
  grid-template-columns: 1.35fr 1fr;
  gap: 30px;
  align-items: start;
}
.cart-items {
  padding: 12px 28px;
}
.c-item {
  display: grid;
  grid-template-columns: 84px 1fr auto;
  gap: 18px;
  align-items: center;
  padding: 18px 0;
  border-bottom: 1px solid var(--line);
}
.c-item:last-of-type {
  border-bottom: none;
}
.c-img {
  width: 84px;
  height: 84px;
  border-radius: var(--radius-sm);
  overflow: hidden;
}
.c-name {
  display: block;
  font-weight: 600;
  font-size: 15px;
  line-height: 1.35;
}
.c-name:hover {
  color: var(--rose-deep);
}
.c-size {
  font-size: 12.5px;
  color: var(--ink-faint);
}
.c-ctrl {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 10px;
}
.qty-btn {
  width: 28px;
  height: 28px;
  border: 1.5px solid var(--line);
  background: var(--surface);
  border-radius: 50%;
  font-size: 15px;
  transition: border-color 0.2s, background 0.2s;
}
.qty-btn:hover {
  border-color: var(--rose);
  background: var(--rose-faint);
}
.qty {
  min-width: 26px;
  text-align: center;
  font-weight: 700;
}
.c-remove {
  margin-left: 10px;
  border: none;
  background: transparent;
  font-size: 12.5px;
  color: var(--ink-faint);
  text-decoration: underline;
}
.c-remove:hover {
  color: var(--rose-deep);
}
.c-price {
  font-family: var(--font-serif);
  font-weight: 700;
  font-size: 17px;
  white-space: nowrap;
}
.cart-actions {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding-top: 18px;
}

.summary {
  position: sticky;
  top: 100px;
}
.summary h3 {
  font-size: 24px;
  margin-bottom: 20px;
}
.sum-row {
  display: flex;
  justify-content: space-between;
  padding: 9px 0;
  font-size: 14.5px;
  color: var(--ink-soft);
}
.sum-note span:last-child {
  font-size: 12.5px;
  text-align: right;
}
.sum-total {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-top: 10px;
  padding-top: 16px;
  border-top: 1.5px solid var(--line);
}
.sum-total strong {
  font-family: var(--font-serif);
  font-size: 26px;
}
.error {
  color: #b03a3a;
  font-size: 13.5px;
  margin-bottom: 12px;
  font-weight: 500;
}
.w100 {
  width: 100%;
}
.wa-hint {
  font-size: 12px;
  color: var(--ink-faint);
  text-align: center;
  margin-top: 10px;
}

.sent-card,
.empty-card {
  max-width: 620px;
  margin: 30px auto 0;
  text-align: center;
  padding: 56px 40px;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow);
}
.sent-emoji,
.empty-emoji {
  font-size: 62px;
  display: block;
  margin-bottom: 14px;
}
.sent-card h2,
.empty-card h2 {
  font-size: 30px;
  margin-bottom: 10px;
}
.sent-card p,
.empty-card p {
  margin-bottom: 26px;
}
.sent-actions {
  display: flex;
  justify-content: center;
  gap: 12px;
  flex-wrap: wrap;
}

@media (max-width: 920px) {
  .cart-grid {
    grid-template-columns: 1fr;
  }
  .summary {
    position: static;
  }
}
@media (max-width: 560px) {
  .c-item {
    grid-template-columns: 64px 1fr;
  }
  .c-img {
    width: 64px;
    height: 64px;
  }
  .c-price {
    grid-column: 2;
    text-align: left;
  }
}
</style>
