<script setup lang="ts">
import type { Product } from '~/types'

const props = defineProps<{ product?: Product }>()
const emit = defineEmits<{ saved: [product: Product] }>()

const categories = [
  { value: 'belleza', label: 'Belleza', emoji: '💄' },
  { value: 'hogar', label: 'Hogar', emoji: '🧺' },
  { value: 'cuidado-personal', label: 'Cuidado Personal', emoji: '🧖‍♀️' },
]

const PALETTES: Record<string, string[][]> = {
  belleza: [
    ['#f7d9d3', '#fbece5'],
    ['#fbe3cf', '#fdf3e6'],
    ['#ecdae1', '#f8edf1'],
    ['#e9cbcc', '#f7e5e2'],
    ['#f0e2cf', '#faf2e4'],
  ],
  hogar: [
    ['#d9ede4', '#eff8f3'],
    ['#cfe7e9', '#ebf4f5'],
    ['#e6e4de', '#f5f3ee'],
    ['#d8e7f1', '#eff6fa'],
    ['#efe3d0', '#faf3e6'],
  ],
  'cuidado-personal': [
    ['#e4e0f3', '#f2f0f9'],
    ['#f8ddda', '#fdeeee'],
    ['#dfe9d9', '#f1f6ed'],
    ['#d8e7f1', '#eff6fa'],
    ['#fbe3cf', '#fdf3e6'],
  ],
}

const form = reactive({
  name: props.product?.name || '',
  price: props.product?.price || 0,
  category: props.product?.category || 'belleza',
  line: props.product?.line || '',
  size: props.product?.size || '',
  emoji: props.product?.emoji || '🛍️',
  gradient: props.product?.gradient?.length ? [...props.product.gradient] : [...PALETTES.belleza[0]],
  image: props.product?.image || '',
  description: props.product?.description || '',
  featured: !!props.product?.featured,
  active: props.product?.active ?? true,
})

const emojiPicks = ['🛍️', '💄', '🧴', '✨', '🧼', '🌿', '🧺', '🧽', '🦷', '💇‍♀️', '🧖‍♀️', '🌞', '💋', '👁️', '💧', '🫧', '🍳', '🚿', '☀️', '🪥', '🎯', '💆‍♀️']

const preview = computed(
  () =>
    ({
      slug: props.product?.slug || 'preview',
      name: form.name || 'Vista previa',
      emoji: form.emoji || '🛍️',
      gradient: form.gradient,
      image: form.image,
    }) as unknown as Product
)

const saving = ref(false)
const error = ref('')

async function onSubmit() {
  error.value = ''
  if (!form.name.trim()) {
    error.value = 'El nombre es obligatorio.'
    return
  }
  if (!form.price || Number(form.price) <= 0) {
    error.value = 'El precio debe ser mayor a 0.'
    return
  }
  saving.value = true
  try {
    const saved = await $fetch<Product>(
      props.product ? `/api/admin/products/${props.product.id}` : '/api/admin/products',
      { method: props.product ? 'PUT' : 'POST', body: { ...form, price: Number(form.price) } }
    )
    emit('saved', saved)
  } catch (e: any) {
    error.value = e?.data?.error || 'No se pudo guardar el producto.'
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div class="pf-grid">
    <form class="form-card" @submit.prevent="onSubmit">
      <div class="row2">
        <div class="field">
          <label for="pf-name">Nombre *</label>
          <input id="pf-name" v-model="form.name" class="input" placeholder="Nombre del producto" />
        </div>
        <div class="field">
          <label for="pf-price">Precio (COP) *</label>
          <input id="pf-price" v-model.number="form.price" class="input" type="number" min="0" step="100" placeholder="99900" />
        </div>
      </div>

      <div class="row3">
        <div class="field">
          <label for="pf-cat">Categoría</label>
          <select id="pf-cat" v-model="form.category" class="select">
            <option v-for="c in categories" :key="c.value" :value="c.value">{{ c.emoji }} {{ c.label }}</option>
          </select>
        </div>
        <div class="field">
          <label for="pf-line">Línea / Marca</label>
          <input id="pf-line" v-model="form.line" class="input" placeholder="Ej: Artistry Skin Nutrition" />
        </div>
        <div class="field">
          <label for="pf-size">Presentación</label>
          <input id="pf-size" v-model="form.size" class="input" placeholder="Ej: 200 ml" />
        </div>
      </div>

      <div class="field">
        <label for="pf-desc">Descripción</label>
        <textarea id="pf-desc" v-model="form.description" class="textarea" placeholder="Beneficios y características del producto…" />
      </div>

      <div class="field">
        <label>Emoji del producto</label>
        <div class="emoji-picks">
          <button
            v-for="e in emojiPicks"
            :key="e"
            type="button"
            class="emoji-pick"
            :class="{ active: form.emoji === e }"
            @click="form.emoji = e"
          >
            {{ e }}
          </button>
        </div>
      </div>

      <div class="field">
        <label>Colores de fondo</label>
        <div class="grad-picks">
          <button
            v-for="(g, i) in PALETTES[form.category] || PALETTES.belleza"
            :key="i"
            type="button"
            class="grad-pick"
            :class="{ active: form.gradient[0] === g[0] }"
            :style="{ background: `linear-gradient(135deg, ${g[0]}, ${g[1]})` }"
            @click="form.gradient = [...g]"
          />
        </div>
      </div>

      <div class="field">
        <label for="pf-img">URL de imagen (opcional)</label>
        <input id="pf-img" v-model="form.image" class="input" placeholder="https://… (dejar vacío usa el emoji y degradado)" />
      </div>

      <div class="toggles">
        <label class="toggle">
          <input v-model="form.featured" type="checkbox" />
          <span class="track" />
          <span>✨ Destacado</span>
        </label>
        <label class="toggle">
          <input v-model="form.active" type="checkbox" />
          <span class="track" />
          <span>🟢 Visible en la tienda</span>
        </label>
      </div>

      <p v-if="error" class="error">{{ error }}</p>

      <button class="btn btn--lg" type="submit" :disabled="saving">
        {{ saving ? 'Guardando…' : props.product ? 'Guardar cambios' : 'Crear producto' }}
      </button>
    </form>

    <div class="preview">
      <div class="preview-card">
        <span class="preview-label">Vista previa</span>
        <div class="preview-media">
          <ProductImage :product="preview" />
        </div>
        <p class="preview-line">{{ form.line || 'Línea del producto' }}</p>
        <h3>{{ form.name || 'Nombre del producto' }}</h3>
        <p class="preview-size">{{ form.size || 'Presentación' }}</p>
        <p class="preview-price">{{ formatCOP(Number(form.price) || 0) }}</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.pf-grid {
  display: grid;
  grid-template-columns: 1fr 300px;
  gap: 26px;
  align-items: start;
}
.row2 {
  display: grid;
  grid-template-columns: 1.5fr 1fr;
  gap: 16px;
}
.row3 {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 16px;
}

.emoji-picks {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.emoji-pick {
  width: 42px;
  height: 42px;
  font-size: 21px;
  border: 1.5px solid var(--line);
  border-radius: 12px;
  background: var(--surface);
  transition: transform 0.15s var(--ease), border-color 0.15s;
}
.emoji-pick:hover {
  transform: scale(1.1);
}
.emoji-pick.active {
  border-color: var(--rose);
  background: var(--rose-soft);
}

.grad-picks {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}
.grad-pick {
  width: 46px;
  height: 46px;
  border-radius: 50%;
  border: 3px solid var(--surface);
  box-shadow: 0 0 0 1.5px var(--line);
  transition: transform 0.15s var(--ease), box-shadow 0.15s;
}
.grad-pick:hover {
  transform: scale(1.1);
}
.grad-pick.active {
  box-shadow: 0 0 0 2.5px var(--rose);
}

.toggles {
  display: flex;
  gap: 26px;
  flex-wrap: wrap;
  margin: 6px 0 22px;
}
.toggle {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
}
.toggle input {
  display: none;
}
.track {
  width: 42px;
  height: 24px;
  border-radius: 999px;
  background: #ddd2ca;
  position: relative;
  transition: background 0.2s;
  flex-shrink: 0;
}
.track::after {
  content: '';
  position: absolute;
  top: 3px;
  left: 3px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #fff;
  transition: transform 0.2s var(--ease);
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);
}
.toggle input:checked + .track {
  background: var(--rose-deep);
}
.toggle input:checked + .track::after {
  transform: translateX(18px);
}

.error {
  color: #b03a3a;
  font-size: 13.5px;
  margin-bottom: 14px;
  font-weight: 500;
}

.preview {
  position: sticky;
  top: 110px;
}
.preview-card {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  padding: 20px;
  box-shadow: var(--shadow);
}
.preview-label {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--ink-faint);
}
.preview-media {
  aspect-ratio: 1 / 1;
  border-radius: var(--radius-sm);
  overflow: hidden;
  margin: 12px 0 16px;
  border: 1px solid var(--line);
}
.preview-line {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--rose-deep);
}
.preview-card h3 {
  font-size: 18px;
  line-height: 1.3;
}
.preview-size {
  font-size: 12.5px;
  color: var(--ink-faint);
}
.preview-price {
  font-family: var(--font-serif);
  font-size: 20px;
  font-weight: 700;
  margin-top: 8px;
}

@media (max-width: 980px) {
  .pf-grid {
    grid-template-columns: 1fr;
  }
  .preview {
    position: static;
    max-width: 320px;
  }
}
@media (max-width: 640px) {
  .row2,
  .row3 {
    grid-template-columns: 1fr;
  }
}
</style>
