<template>
  <div class="site">
    <a class="skip-link" href="#main">Saltar al contenido</a>
    <AppHeader />
    <main id="main">
      <slot />
    </main>
    <AppFooter />
    <CartDrawer />
    <WhatsAppFloat />
    <Toast />
  </div>
</template>

<style scoped>
.site {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}
main {
  flex: 1;
}
</style>
