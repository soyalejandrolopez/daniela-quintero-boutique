<script setup lang="ts">
const { settings, waLink } = useStoreSettings()
const year = new Date().getFullYear()
</script>

<template>
  <footer class="footer">
    <div class="container">
      <div class="footer-grid">
        <div class="f-brand">
          <div class="f-logo">
            <span class="f-mark">D</span>
            <span class="f-name">Daniela Quintero</span>
          </div>
          <p class="f-desc">
            Tienda virtual de productos de belleza, hogar y cuidado personal con las marcas
            más confiables del catálogo 2026. Elige, arma tu carrito y pide cómodamente por
            WhatsApp.
          </p>
          <a :href="waLink(settings.welcomeMessage)" target="_blank" rel="noopener" class="btn btn--wa btn--sm">
            Escríbenos por WhatsApp
          </a>
        </div>

        <nav class="f-col" aria-label="Enlaces">
          <h4>Tienda</h4>
          <NuxtLink to="/">Inicio</NuxtLink>
          <NuxtLink to="/productos">Todos los productos</NuxtLink>
          <NuxtLink to="/carrito">Mi carrito</NuxtLink>
        </nav>

        <nav class="f-col" aria-label="Categorías">
          <h4>Categorías</h4>
          <NuxtLink to="/productos?categoria=belleza">Belleza</NuxtLink>
          <NuxtLink to="/productos?categoria=hogar">Hogar</NuxtLink>
          <NuxtLink to="/productos?categoria=cuidado-personal">Cuidado Personal</NuxtLink>
        </nav>

        <div class="f-col">
          <h4>Contacto</h4>
          <p>Catálogo Colombia 2026</p>
          <p>Pedidos por WhatsApp:</p>
          <a class="f-phone" :href="waLink(settings.welcomeMessage)" target="_blank" rel="noopener">
            {{ settings.whatsappNumber }}
          </a>
        </div>
      </div>

      <div class="f-bottom">
        <span>© {{ year }} {{ settings.storeName }} — Todos los derechos reservados.</span>
        <span>Hecho con 💗 para tu belleza y tu hogar.</span>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  background: #241b16;
  color: #d9ccc4;
  padding-top: 72px;
}
.footer-grid {
  display: grid;
  grid-template-columns: 1.4fr 1fr 1fr 1fr;
  gap: 40px;
  padding-bottom: 48px;
}
.f-logo {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}
.f-mark {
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
.f-name {
  font-family: var(--font-serif);
  font-size: 20px;
  color: #fff;
}
.f-desc {
  color: #b3a399;
  font-size: 14.5px;
  margin-bottom: 20px;
  max-width: 340px;
}
.f-col h4 {
  color: #fff;
  font-family: var(--font-sans);
  font-size: 12.5px;
  font-weight: 600;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  margin-bottom: 16px;
  color: var(--gold);
}
.f-col a {
  display: block;
  padding: 6px 0;
  color: #c9bbb0;
  font-size: 14.5px;
  transition: color 0.2s, transform 0.2s var(--ease);
}
.f-col a:hover {
  color: #fff;
  transform: translateX(4px);
}
.f-col p {
  color: #b3a399;
  font-size: 14.5px;
  padding: 3px 0;
}
.f-phone {
  font-weight: 600;
  color: var(--green-wa) !important;
}
.f-bottom {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 10px;
  padding: 22px 0;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  font-size: 13px;
  color: #8f8178;
}
@media (max-width: 900px) {
  .footer-grid {
    grid-template-columns: 1fr 1fr;
  }
}
@media (max-width: 540px) {
  .footer-grid {
    grid-template-columns: 1fr;
  }
}
</style>
