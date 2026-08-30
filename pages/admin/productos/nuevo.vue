<script setup lang="ts">
definePageMeta({ middleware: 'admin-auth' })

const { push } = useToast()

function onSaved() {
  push('Producto creado correctamente', '✅')
  navigateTo('/admin/productos')
}

useHead({ title: 'Nuevo producto — Panel admin' })
</script>

<template>
  <AdminShell title="Nuevo producto">
    <ProductForm @saved="onSaved" />
  </AdminShell>
</template>
