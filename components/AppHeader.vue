<script setup lang="ts">
import { useCart } from '~/composables/useCart'

const route = useRoute()
const cart = useCart()
const { user } = useAuth()

const scrolled = ref(false)
const mobileOpen = ref(false)

function onScroll() {
  scrolled.value = window.scrollY > 12
}
onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
})
onBeforeUnmount(() => window.removeEventListener('scroll', onScroll))

watch(
  () => route.fullPath,
  () => (mobileOpen.value = false)
)

const nav = [
  { label: 'Inicio', to: '/' },
  { label: 'Tienda', to: '/productos' },
  { label: 'Belleza', to: '/productos?categoria=belleza' },
  { label: 'Hogar', to: '/productos?categoria=hogar' },
  { label: 'Cuidado Personal', to: '/productos?categoria=cuidado-personal' },
]

function isActive(item: { to: string }) {
  const [path, query] = item.to.split('?')
  if (!query) return route.path === path
  const q = new URLSearchParams(query)
  return route.path === path && route.query.categoria === q.get('categoria')
}
</script>

<template>
  <header class="header" :class="{ 'is-scrolled': scrolled }">
    <div class="header-inner container">
      <NuxtLink to="/" class="brand" aria-label="Daniela Quintero Boutique — Inicio">
        <span class="brand-mark" aria-hidden="true">D</span>
        <span class="brand-text">
          <strong>Daniela Quintero</strong>
          <em>Boutique</em>
        </span>
      </NuxtLink>

      <nav class="nav" aria-label="Principal">
        <NuxtLink
          v-for="item in nav"
          :key="item.to"
          :to="item.to"
          class="nav-link"
          :class="{ active: isActive(item) }"
        >
          {{ item.label }}
        </NuxtLink>
      </nav>

      <div class="actions">
        <NuxtLink
          v-if="user"
          to="/admin"
          class="btn btn--ghost btn--sm admin-link"
          title="Panel de administración"
        >
          Panel
        </NuxtLink>
        <button class="icon-btn cart-btn" aria-label="Abrir carrito" @click="cart.open()">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <path d="M6 6h15l-1.5 9h-12z" />
            <path d="M6 6L5 3H2" />
            <circle cx="9" cy="20" r="1.4" />
            <circle cx="18" cy="20" r="1.4" />
          </svg>
          <span v-if="cart.count.value > 0" class="cart-badge">{{ cart.count.value > 99 ? '99+' : cart.count.value }}</span>
        </button>
        <button class="icon-btn burger" :aria-expanded="mobileOpen" aria-label="Abrir menú" @click="mobileOpen = !mobileOpen">
          <span />
          <span />
          <span />
        </button>
      </div>
    </div>

    <Transition name="menu">
      <nav v-if="mobileOpen" class="mobile-menu" aria-label="Menú móvil">
        <div class="container">
          <NuxtLink v-for="item in nav" :key="item.to" :to="item.to" class="mobile-link">
            {{ item.label }}
          </NuxtLink>
          <NuxtLink v-if="user" to="/admin" class="mobile-link">Panel de administración</NuxtLink>
          <div class="mobile-cta">
            <NuxtLink to="/productos" class="btn btn--gold" @click="mobileOpen = false">Explorar catálogo</NuxtLink>
          </div>
        </div>
      </nav>
    </Transition>
  </header>
</template>

<style scoped>
.header {
  position: sticky;
  top: 0;
  z-index: 50;
  background: transparent;
  transition: background 0.3s var(--ease), box-shadow 0.3s var(--ease), backdrop-filter 0.3s;
}
.header.is-scrolled {
  background: rgba(253, 250, 246, 0.86);
  backdrop-filter: blur(14px);
  box-shadow: 0 1px 0 var(--line), 0 10px 30px rgba(43, 33, 28, 0.05);
}

.header-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  height: 76px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
}
.brand-mark {
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  border-radius: 14px;
  background: linear-gradient(135deg, var(--rose), var(--gold));
  color: #fff;
  font-family: var(--font-serif);
  font-size: 22px;
  font-weight: 700;
  box-shadow: 0 6px 16px rgba(201, 134, 134, 0.35);
}
.brand-text {
  display: flex;
  flex-direction: column;
  line-height: 1.05;
}
.brand-text strong {
  font-family: var(--font-serif);
  font-size: 17px;
  font-weight: 700;
}
.brand-text em {
  font-style: normal;
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.42em;
  text-transform: uppercase;
  color: var(--rose-deep);
}

.nav {
  display: flex;
  gap: 6px;
}
.nav-link {
  padding: 9px 14px;
  border-radius: 999px;
  font-size: 14.5px;
  font-weight: 500;
  color: var(--ink-soft);
  transition: color 0.2s, background 0.2s;
}
.nav-link:hover {
  color: var(--ink);
  background: var(--rose-faint);
}
.nav-link.active {
  color: var(--rose-deep);
  background: var(--rose-soft);
  font-weight: 600;
}

.actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.icon-btn {
  position: relative;
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: 1.5px solid var(--line);
  background: var(--surface);
  color: var(--ink);
  transition: border-color 0.2s, transform 0.2s var(--ease), box-shadow 0.2s;
}
.icon-btn:hover {
  border-color: var(--rose);
  transform: translateY(-2px);
  box-shadow: var(--shadow);
}
.cart-badge {
  position: absolute;
  top: -4px;
  right: -4px;
  min-width: 20px;
  height: 20px;
  padding-inline: 5px;
  border-radius: 999px;
  background: var(--rose-deep);
  color: #fff;
  font-size: 11.5px;
  font-weight: 700;
  display: grid;
  place-items: center;
  box-shadow: 0 3px 8px rgba(173, 95, 95, 0.4);
}

.burger {
  display: none;
  flex-direction: column;
  justify-content: center;
  gap: 4.5px;
}
.burger span {
  width: 18px;
  height: 2px;
  border-radius: 2px;
  background: currentColor;
  transition: transform 0.25s var(--ease), opacity 0.2s;
}

.mobile-menu {
  position: fixed;
  inset: 76px 0 auto 0;
  background: var(--bg);
  border-bottom: 1px solid var(--line);
  box-shadow: var(--shadow-lg);
  padding: 18px 0 26px;
  overflow: auto;
  max-height: calc(100vh - 76px);
}
.mobile-link {
  display: block;
  padding: 13px 0;
  font-family: var(--font-serif);
  font-size: 21px;
  border-bottom: 1px solid var(--line);
}
.mobile-cta {
  margin-top: 20px;
}

.menu-enter-active,
.menu-leave-active {
  transition: opacity 0.25s var(--ease), transform 0.25s var(--ease);
}
.menu-enter-from,
.menu-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

@media (max-width: 960px) {
  .nav {
    display: none;
  }
  .burger {
    display: flex;
  }
}
@media (max-width: 480px) {
  .admin-link {
    display: none;
  }
}
</style>
