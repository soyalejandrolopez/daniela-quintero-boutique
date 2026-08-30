import type { CartItem, Product } from '~/types'

const STORAGE_KEY = 'dq-cart'
let hydrated = false

export const useCart = () => {
  const items = useState<CartItem[]>('cart-items', () => [])
  const isOpen = useState<boolean>('cart-open', () => false)

  if (import.meta.client && !hydrated) {
    hydrated = true
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) items.value = JSON.parse(raw)
    } catch {
      /* ignore */
    }
    watch(
      items,
      (value) => {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
        } catch {
          /* ignore */
        }
      },
      { deep: true }
    )
  }

  const count = computed(() => items.value.reduce((acc, it) => acc + it.qty, 0))
  const total = computed(() => items.value.reduce((acc, it) => acc + it.price * it.qty, 0))

  function add(product: Product | CartItem, qty = 1) {
    const existing = items.value.find((it) => it.slug === product.slug)
    if (existing) {
      existing.qty = Math.min(99, existing.qty + qty)
    } else {
      items.value.push({
        id: product.id,
        slug: product.slug,
        name: product.name,
        price: product.price,
        size: product.size,
        emoji: product.emoji,
        gradient: product.gradient,
        image: product.image,
        line: (product as Product).line || '',
        qty: Math.min(99, qty),
      })
    }
  }

  function setQty(slug: string, qty: number) {
    const item = items.value.find((it) => it.slug === slug)
    if (!item) return
    if (qty <= 0) {
      items.value = items.value.filter((it) => it.slug !== slug)
    } else {
      item.qty = Math.min(99, qty)
    }
  }

  function remove(slug: string) {
    items.value = items.value.filter((it) => it.slug !== slug)
  }

  function clear() {
    items.value = []
  }

  function open() {
    isOpen.value = true
  }

  function close() {
    isOpen.value = false
  }

  function toggle() {
    isOpen.value = !isOpen.value
  }

  return { items, isOpen, count, total, add, setQty, remove, clear, open, close, toggle }
}
