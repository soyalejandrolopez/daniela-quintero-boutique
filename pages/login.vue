<script setup lang="ts">
const route = useRoute()
const { login } = useAuth()

const username = ref('')
const password = ref('')
const error = ref('')
const pending = ref(false)

async function onSubmit() {
  error.value = ''
  if (!username.value.trim() || !password.value) {
    error.value = 'Ingresa usuario y contraseña'
    return
  }
  pending.value = true
  try {
    await login(username.value.trim(), password.value)
    // Solo acepta redirects internos (evita open-redirect hacia sitios externos)
    const redirect =
      typeof route.query.redirect === 'string' &&
      route.query.redirect.startsWith('/') &&
      !route.query.redirect.startsWith('//')
        ? route.query.redirect
        : '/admin'
    await navigateTo(redirect)
  } catch (e: any) {
    error.value = e?.data?.error || 'No se pudo iniciar sesión'
  } finally {
    pending.value = false
  }
}

useHead({ title: 'Acceso administrador — Daniela Quintero Boutique' })
</script>

<template>
  <section class="login-section">
    <div class="login-card pop-in">
      <div class="l-brand">
        <span class="l-mark">D</span>
        <div>
          <strong>Daniela Quintero</strong>
          <em>Boutique</em>
        </div>
      </div>
      <span class="eyebrow" style="justify-content: center">Panel de administración</span>
      <h1>Bienvenida de nuevo</h1>
      <p class="l-sub">Ingresa para gestionar productos, pedidos y ajustes de la tienda.</p>

      <form @submit.prevent="onSubmit">
        <div class="field">
          <label for="username">Usuario</label>
          <input id="username" v-model="username" class="input" autocomplete="username" placeholder="admin" />
        </div>
        <div class="field">
          <label for="password">Contraseña</label>
          <input id="password" v-model="password" class="input" type="password" autocomplete="current-password" placeholder="••••••••" />
        </div>

        <p v-if="error" class="error">{{ error }}</p>

        <button class="btn btn--lg w100" type="submit" :disabled="pending">
          {{ pending ? 'Ingresando…' : 'Ingresar al panel' }}
        </button>
      </form>

    </div>
  </section>
</template>

<style scoped>
.login-section {
  min-height: calc(100vh - 76px);
  display: grid;
  place-items: center;
  padding: 48px 20px;
  background:
    radial-gradient(700px 400px at 85% 0%, rgba(201, 134, 134, 0.2), transparent 60%),
    radial-gradient(600px 400px at 0% 100%, rgba(185, 138, 78, 0.14), transparent 55%),
    var(--bg);
}
.login-card {
  width: 100%;
  max-width: 420px;
  padding: 40px 36px;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
  text-align: center;
}
.l-brand {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  margin-bottom: 26px;
}
.l-mark {
  display: grid;
  place-items: center;
  width: 46px;
  height: 46px;
  border-radius: 15px;
  background: linear-gradient(135deg, var(--rose), var(--gold));
  color: #fff;
  font-family: var(--font-serif);
  font-size: 23px;
  font-weight: 700;
}
.l-brand > div {
  display: flex;
  flex-direction: column;
  text-align: left;
  line-height: 1.1;
}
.l-brand strong {
  font-family: var(--font-serif);
  font-size: 18px;
}
.l-brand em {
  font-style: normal;
  font-size: 10.5px;
  letter-spacing: 0.4em;
  text-transform: uppercase;
  color: var(--rose-deep);
}
.login-card h1 {
  font-size: 28px;
  margin-bottom: 8px;
}
.l-sub {
  font-size: 14.5px;
  margin-bottom: 26px;
}
form {
  text-align: left;
}
.error {
  color: #b03a3a;
  font-size: 13.5px;
  margin-bottom: 14px;
  font-weight: 500;
}
.w100 {
  width: 100%;
}
</style>
