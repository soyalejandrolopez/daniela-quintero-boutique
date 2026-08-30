/* ------------------------------------------------------------------ */
/* Capa de datos asíncrona compatible con Cloudflare D1 y con el       */
/* adaptador local (node:sqlite) usado en desarrollo.                  */
/* ------------------------------------------------------------------ */

/* ---------- Tipos (API estilo D1) ---------- */

export interface DbStatement {
  bind(...params: unknown[]): DbStatement
  all(): Promise<{ results: Array<Record<string, unknown>> }>
  first(): Promise<Record<string, unknown> | null>
  run(): Promise<{ meta: { last_row_id: number; changes: number } }>
}

export interface Db {
  prepare(sql: string): DbStatement
}

/* ---------- Resolución del binding ---------- */

/**
 * Devuelve el binding D1 del worker (Cloudflare) o, en desarrollo,
 * el adaptador local basado en node:sqlite.
 * En Cloudflare Pages el runtime expone el env en `globalThis.__env__`;
 * se usa como respaldo porque el fetch interno SSR (localFetch) no
 * propaga el contexto `_platform` del evento.
 */
export async function useDb(c: any): Promise<Db> {
  const binding = c.env?.DB || (globalThis as any).__env__?.DB || undefined
  if (binding) return binding
  // Si estamos en Cloudflare pero falta el binding, falla con un error claro
  // en vez de intentar el adaptador local (que no existe ahí).
  if ((globalThis as any).__env__) {
    throw new Error("Binding D1 'DB' no configurado en Cloudflare. Revisa wrangler.toml y vuelve a desplegar.")
  }
  const { getLocalDb } = await import('./db-local')
  return getLocalDb()
}

/* ---------- Helpers de consulta ---------- */

export async function qAll(db: Db, sql: string, ...params: unknown[]) {
  const res = await db.prepare(sql).bind(...params).all()
  return res.results
}

export async function qOne(db: Db, sql: string, ...params: unknown[]) {
  return await db.prepare(sql).bind(...params).first()
}

export async function qRun(db: Db, sql: string, ...params: unknown[]) {
  const res = await db.prepare(sql).bind(...params).run()
  return Number(res?.meta?.last_row_id ?? 0)
}

/* ---------- Utilidades generales ---------- */

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/™/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

const hex = (bytes: Uint8Array) => Array.from(bytes).map((b) => b.toString(16).padStart(2, '0')).join('')

/**
 * Hash de contraseñas con PBKDF2 (Web Crypto): funciona en Node y en
 * Cloudflare Workers. Formato: `pbkdf2:<iterations>:<saltHex>:<hashHex>`.
 */
const PBKDF2_ITERATIONS = 100_000

export async function hashPassword(password: string): Promise<string> {
  const salt = new Uint8Array(16)
  crypto.getRandomValues(salt)
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, [
    'deriveBits',
  ])
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations: PBKDF2_ITERATIONS },
    key,
    512
  )
  return `pbkdf2:${PBKDF2_ITERATIONS}:${hex(salt)}:${hex(new Uint8Array(bits))}`
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const parts = stored.split(':')
  if (parts.length !== 4 || parts[0] !== 'pbkdf2') return false
  const iterations = Number(parts[1])
  const saltHex = parts[2]
  const hashHex = parts[3]
  if (!Number.isFinite(iterations) || !saltHex || !hashHex) return false
  const salt = new Uint8Array(saltHex.match(/.{2}/g)!.map((b) => parseInt(b, 16)))
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, [
    'deriveBits',
  ])
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, key, 512)
  const candidate = hex(new Uint8Array(bits))
  // Comparación en tiempo constante
  if (candidate.length !== hashHex.length) return false
  let diff = 0
  for (let i = 0; i < candidate.length; i++) {
    diff |= candidate.charCodeAt(i) ^ hashHex.charCodeAt(i)
  }
  return diff === 0
}

/* ---------- Ajustes (con respaldo a variables de entorno) ---------- */

const SETTING_FALLBACKS: Record<string, () => string> = {
  whatsapp_number: () => process.env.NUXT_PUBLIC_WHATSAPP_NUMBER || '573001234567',
  store_name: () => 'Daniela Quintero Boutique',
  welcome_message: () => '¡Hola! 👋 Quiero más información sobre sus productos.',
}

export async function getSetting(db: Db, key: string): Promise<string> {
  const row = await qOne(db, 'SELECT value FROM settings WHERE key = ?', key)
  if (row) return String(row.value)
  const fallback = SETTING_FALLBACKS[key]
  return fallback ? fallback() : ''
}

export async function setSetting(db: Db, key: string, value: string): Promise<void> {
  await qRun(
    db,
    'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
    key,
    value
  )
}

/* ---------- Productos ---------- */

export interface ProductRow {
  id: number
  slug: string
  name: string
  description: string
  price: number
  category: string
  line: string
  size: string
  emoji: string
  gradient: string
  image: string
  featured: number
  active: number
  created_at: string
  updated_at: string
}

export function rowToProduct(row: Record<string, unknown>) {
  let gradient: string[] = []
  try {
    gradient = JSON.parse(String(row.gradient || '[]'))
  } catch {
    gradient = []
  }
  return {
    id: Number(row.id),
    slug: row.slug,
    name: row.name,
    description: row.description || '',
    price: Number(row.price),
    category: row.category,
    line: row.line || '',
    size: row.size || '',
    emoji: row.emoji || '🛍️',
    gradient,
    image: row.image || '',
    featured: !!Number(row.featured),
    active: !!Number(row.active),
    created_at: row.created_at,
  }
}
