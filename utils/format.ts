export function formatCOP(value: number): string {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(value)
}

export function formatDate(value: string): string {
  if (!value) return ''
  const d = new Date(value.replace(' ', 'T') + 'Z')
  if (Number.isNaN(d.getTime())) return value
  return new Intl.DateTimeFormat('es-CO', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d)
}

export const CATEGORY_LABELS: Record<string, string> = {
  belleza: 'Belleza',
  hogar: 'Hogar',
  'cuidado-personal': 'Cuidado Personal',
}

export const CATEGORY_EMOJI: Record<string, string> = {
  belleza: '💄',
  hogar: '🧺',
  'cuidado-personal': '🧖‍♀️',
}

export const ORDER_STATUS_LABELS: Record<string, string> = {
  nuevo: 'Nuevo',
  en_proceso: 'En proceso',
  enviado: 'Enviado',
  entregado: 'Entregado',
  cancelado: 'Cancelado',
}

export const ORDER_STATUS_COLORS: Record<string, string> = {
  nuevo: '#b98a4e',
  en_proceso: '#c98686',
  enviado: '#4f8a6f',
  entregado: '#2f6d4f',
  cancelado: '#a03a3a',
}
