export default defineNuxtPlugin(async () => {
  const auth = useAuth()
  const settings = useStoreSettings()
  // El carrito se hidrata dentro de useCart() al ser llamado.

  await Promise.allSettled([auth.refresh(), settings.refresh()])
})
