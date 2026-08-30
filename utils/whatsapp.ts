import type { CartItem, StoreSettings } from '~/types'
import { formatCOP } from './format'

export function buildOrderMessage(
  settings: StoreSettings,
  customer: { name: string; phone: string; city: string; note: string },
  items: CartItem[]
): string {
  const lines: string[] = []
  lines.push(`Hola *${settings.storeName}* 👋, quiero hacer el siguiente pedido:`)
  lines.push('')
  lines.push('*🛍️ Mi pedido:*')
  items.forEach((item, i) => {
    lines.push(
      `${i + 1}. ${item.emoji} *${item.name}*${item.size ? ` (${item.size})` : ''} x${item.qty} — ${formatCOP(item.price * item.qty)}`
    )
  })
  const subtotal = items.reduce((acc, it) => acc + it.price * it.qty, 0)
  lines.push('')
  lines.push(`*Total: ${formatCOP(subtotal)}*`)
  lines.push('')
  lines.push('*👤 Mis datos:*')
  lines.push(`Nombre: ${customer.name}`)
  if (customer.phone) lines.push(`Teléfono: ${customer.phone}`)
  if (customer.city) lines.push(`Ciudad: ${customer.city}`)
  if (customer.note) lines.push(`Nota: ${customer.note}`)
  lines.push('')
  lines.push('Quedo atento/a a la confirmación 🙌')
  return lines.join('\n')
}

export function waLink(number: string, message: string): string {
  return `https://wa.me/${String(number).replace(/\D/g, '')}?text=${encodeURIComponent(message)}`
}
