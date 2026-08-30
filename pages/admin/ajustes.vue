<script setup lang="ts">
import type { StoreSettings } from '~/types'

definePageMeta({ middleware: 'admin-auth' })

const { push } = useToast()
const { refresh: refreshSettings } = useStoreSettings()

const requestFetch = useRequestFetch()
const { data: serverSettings } = await useAsyncData<StoreSettings>('admin-settings', () =>
  requestFetch('/api/admin/settings')
)

const form = reactive({
  whatsappNumber: serverSettings.value?.whatsappNumber || '',
  storeName: serverSettings.value?.storeName || '',
  welcomeMessage: serverSettings.value?.welcomeMessage || '',
})

const saving = ref(false)

async function saveSettings() {
  saving.value = true
  try {
    await $fetch('/api/admin/settings', { method: 'PUT', body: form })
    await refreshSettings()
    push('Ajustes guardados', '⚙️')
  } catch (e: any) {
    push(e?.data?.error || 'Error al guardar', '⚠️')
  } finally {
    saving.value = false
  }
}

const pass = reactive({ current: '', next: '', confirm: '' })
const passSaving = ref(false)
const passMsg = ref('')

async function savePassword() {
  passMsg.value = ''
  if (!pass.current) {
    passMsg.value = 'Ingresa tu contraseña actual.'
    return
  }
  if (pass.next.length < 6) {
    passMsg.value = 'La nueva contraseña debe tener al menos 6 caracteres.'
    return
  }
  if (pass.next !== pass.confirm) {
    passMsg.value = 'Las contraseñas nuevas no coinciden.'
    return
  }
  passSaving.value = true
  try {
    await $fetch('/api/admin/password', {
      method: 'POST',
      body: { currentPassword: pass.current, newPassword: pass.next },
    })
    pass.current = ''
    pass.next = ''
    pass.confirm = ''
    push('Contraseña actualizada', '🔒')
  } catch (e: any) {
    passMsg.value = e?.data?.error || 'Error al cambiar la contraseña.'
  } finally {
    passSaving.value = false
  }
}

useHead({ title: 'Ajustes — Panel admin' })
</script>

<template>
  <AdminShell title="Ajustes">
    <div class="settings-grid">
      <div class="form-card">
        <h3>Tienda y WhatsApp</h3>
        <p class="sub">Estos datos se usan en el botón flotante y al finalizar los pedidos.</p>

        <div class="field">
          <label for="st-wa">Número de WhatsApp (formato internacional, sin +)</label>
          <input id="st-wa" v-model="form.whatsappNumber" class="input" placeholder="573001234567" />
        </div>
        <div class="field">
          <label for="st-name">Nombre de la tienda</label>
          <input id="st-name" v-model="form.storeName" class="input" placeholder="Daniela Quintero Boutique" />
        </div>
        <div class="field">
          <label for="st-msg">Mensaje de bienvenida por WhatsApp</label>
          <textarea id="st-msg" v-model="form.welcomeMessage" class="textarea" placeholder="¡Hola! 👋 Quiero más información…" />
        </div>

        <button class="btn" :disabled="saving" @click="saveSettings">
          {{ saving ? 'Guardando…' : 'Guardar ajustes' }}
        </button>
      </div>

      <div class="form-card">
        <h3>Cambiar contraseña</h3>
        <p class="sub">Actualiza la contraseña de acceso al panel.</p>

        <div class="field">
          <label for="pw-cur">Contraseña actual</label>
          <input id="pw-cur" v-model="pass.current" class="input" type="password" autocomplete="current-password" />
        </div>
        <div class="field">
          <label for="pw-new">Nueva contraseña</label>
          <input id="pw-new" v-model="pass.next" class="input" type="password" autocomplete="new-password" />
        </div>
        <div class="field">
          <label for="pw-conf">Confirmar nueva contraseña</label>
          <input id="pw-conf" v-model="pass.confirm" class="input" type="password" autocomplete="new-password" />
        </div>

        <p v-if="passMsg" class="msg" :class="{ err: passMsg.includes('incorrecta') || passMsg.includes('mínimo') || passMsg.includes('coinciden') }">{{ passMsg }}</p>

        <button class="btn btn--outline" :disabled="passSaving" @click="savePassword">
          {{ passSaving ? 'Cambiando…' : 'Cambiar contraseña' }}
        </button>
      </div>
    </div>
  </AdminShell>
</template>

<style scoped>
.settings-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 22px;
  align-items: start;
}
.settings-grid h3 {
  font-size: 22px;
  margin-bottom: 6px;
}
.sub {
  font-size: 13.5px;
  margin-bottom: 22px;
}
.msg {
  font-size: 13px;
  color: #2f6d4f;
  font-weight: 500;
  margin-bottom: 14px;
}
.msg.err {
  color: #b03a3a;
}
@media (max-width: 900px) {
  .settings-grid {
    grid-template-columns: 1fr;
  }
}
</style>
