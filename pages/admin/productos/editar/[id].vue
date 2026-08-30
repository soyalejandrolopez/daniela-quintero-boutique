<script setup lang="ts">
import type { Product } from '~/types'

definePageMeta({ middleware: 'admin-auth' })

const route = useRoute()
const { push } = useToast()

const requestFetch = useRequestFetch()
const { data: product, pending } = await useAsyncData<Product>(
  `admin-product-${route.params.id}`,
  () => requestFetch(`/api/admin/products/${route.params.id}`)
)

function onSaved() {
  push('Cambios guardados', '✅')
  navigateTo('/admin/productos')
}

useHead({ title: computed(() => (product.value ? `Editar: ${product.value.name}` : 'Editar producto')) })
</script>

<template>
  <AdminShell :title="product ? `Editar: ${product.name}` : 'Editar producto'">
    <div v-if="pending && !product" class="panel-skel" />
    <ProductForm v-else-if="product" :product="product" @saved="onSaved" />
    <p v-else class="missing">No se encontró el producto.</p>
  </AdminShell>
</template>

<style scoped>
.panel-skel {
  height: 480px;
  border-radius: var(--radius);
  background: linear-gradient(90deg, #eee5de 25%, #f7f1eb 50%, #eee5de 75%);
  background-size: 400px 100%;
  animation: shimmer 1.3s infinite linear;
}
.missing {
  color: var(--ink-faint);
  padding: 40px;
}
</style>
