<script setup lang="ts">
defineProps<{ title: string }>()

const route = useRoute()
const { user, logout } = useAuth()

const links = [
  { to: '/admin', label: 'Resumen', icon: '📊' },
  { to: '/admin/productos', label: 'Productos', icon: '📦' },
  { to: '/admin/pedidos', label: 'Pedidos', icon: '🧾' },
  { to: '/admin/ajustes', label: 'Ajustes', icon: '⚙️' },
]
</script>

<template>
  <div class="admin">
    <aside class="aside">
      <NuxtLink to="/admin" class="aside-brand">
        <span class="brand-mark">D</span>
        <span class="brand-txt">
          <strong>Daniela Quintero</strong>
          <em>Panel admin</em>
        </span>
      </NuxtLink>

      <nav class="aside-nav" aria-label="Panel de administración">
        <NuxtLink
          v-for="l in links"
          :key="l.to"
          :to="l.to"
          class="aside-link"
          :class="{ active: route.path === l.to }"
        >
          <span class="l-icon">{{ l.icon }}</span>
          {{ l.label }}
        </NuxtLink>
      </nav>

      <div class="aside-foot">
        <div class="avatar">{{ (user?.name || user?.username || 'A').charAt(0).toUpperCase() }}</div>
        <div class="u-info">
          <strong>{{ user?.name || user?.username }}</strong>
          <button class="u-logout" @click="logout()">Cerrar sesión</button>
        </div>
        <NuxtLink to="/" class="u-store">Ver tienda ↗</NuxtLink>
      </div>
    </aside>

    <div class="content">
      <header class="topbar">
        <h1>{{ title }}</h1>
      </header>
      <div class="content-inner">
        <slot />
      </div>
    </div>
  </div>
</template>

<style scoped>
.admin {
  display: grid;
  grid-template-columns: 250px 1fr;
  min-height: calc(100vh - 76px);
}
.aside {
  position: sticky;
  top: 76px;
  align-self: start;
  height: calc(100vh - 76px);
  display: flex;
  flex-direction: column;
  padding: 24px 18px;
  background: #241b16;
  color: #c9bbb0;
}
.aside-brand {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 8px 22px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  margin-bottom: 20px;
}
.brand-mark {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: 13px;
  background: linear-gradient(135deg, var(--rose), var(--gold));
  color: #fff;
  font-family: var(--font-serif);
  font-size: 20px;
  font-weight: 700;
}
.brand-txt {
  display: flex;
  flex-direction: column;
  line-height: 1.1;
}
.brand-txt strong {
  font-family: var(--font-serif);
  color: #fff;
  font-size: 16px;
}
.brand-txt em {
  font-style: normal;
  font-size: 10px;
  letter-spacing: 0.3em;
  text-transform: uppercase;
  color: var(--gold);
}

.aside-nav {
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex: 1;
}
.aside-link {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  border-radius: var(--radius-sm);
  font-size: 15px;
  font-weight: 500;
  transition: background 0.2s, color 0.2s, transform 0.2s var(--ease);
}
.aside-link:hover {
  background: rgba(255, 255, 255, 0.06);
  color: #fff;
  transform: translateX(3px);
}
.aside-link.active {
  background: var(--rose-deep);
  color: #fff;
}
.l-icon {
  font-size: 17px;
}

.aside-foot {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 16px 8px 0;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  flex-wrap: wrap;
}
.avatar {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border-radius: 50%;
  background: var(--gold);
  color: #fff;
  font-weight: 700;
}
.u-info {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
}
.u-info strong {
  color: #fff;
  font-size: 14px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.u-logout {
  border: none;
  background: transparent;
  color: #a89385;
  font-size: 12.5px;
  text-align: left;
  padding: 0;
  text-decoration: underline;
}
.u-logout:hover {
  color: #fff;
}
.u-store {
  font-size: 12.5px;
  color: var(--gold);
  white-space: nowrap;
}

.content {
  min-width: 0;
  background: var(--bg-alt);
}
.topbar {
  position: sticky;
  top: 76px;
  z-index: 5;
  padding: 20px 32px;
  background: rgba(253, 250, 246, 0.9);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid var(--line);
}
.topbar h1 {
  font-size: 28px;
}
.content-inner {
  padding: 28px 32px 60px;
}

@media (max-width: 860px) {
  .admin {
    grid-template-columns: 1fr;
  }
  .aside {
    position: static;
    height: auto;
    flex-direction: row;
    align-items: center;
    gap: 14px;
    padding: 12px 16px;
    overflow-x: auto;
  }
  .aside-brand {
    border: none;
    margin: 0;
    padding: 0 8px 0 0;
    flex-shrink: 0;
  }
  .aside-nav {
    flex-direction: row;
    gap: 6px;
    flex: 1;
    min-width: max-content;
  }
  .aside-link {
    white-space: nowrap;
    padding: 9px 13px;
  }
  .aside-foot {
    display: none;
  }
  .topbar {
    top: 0;
  }
  .content-inner {
    padding: 20px 16px 50px;
  }
}
</style>
