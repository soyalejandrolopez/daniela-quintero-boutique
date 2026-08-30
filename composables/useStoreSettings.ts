import type { StoreSettings } from '~/types'

export const useStoreSettings = () => {
  const config = useRuntimeConfig()
  const settings = useState<StoreSettings>('store-settings', () => ({
    whatsappNumber: config.public.whatsappNumber,
    storeName: config.public.storeName,
    welcomeMessage: '¡Hola! 👋 Quiero más información sobre sus productos.',
  }))

  async function refresh() {
    try {
      const data = await $fetch<StoreSettings>('/api/settings/public')
      settings.value = { ...settings.value, ...data }
    } catch {
      /* mantiene los valores por defecto */
    }
  }

  function waLink(message: string): string {
    return `https://wa.me/${String(settings.value.whatsappNumber).replace(/\D/g, '')}?text=${encodeURIComponent(message)}`
  }

  return { settings, refresh, waLink }
}
