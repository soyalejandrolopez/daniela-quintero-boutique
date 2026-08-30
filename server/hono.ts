import { Hono } from 'hono'
import { getCookie, setCookie, deleteCookie } from 'hono/cookie'
import { SignJWT, jwtVerify } from 'jose'
import {
  useDb,
  getSetting,
  setSetting,
  slugify,
  hashPassword,
  verifyPassword,
  rowToProduct,
  type ProductRow,
} from './db'

const app = new Hono().basePath('/api')

app.onError((err, c) => {
  console.error('[hono] error:', err)
  return c.json({ error: 'Error interno del servidor' }, 500)
})

app.notFound((c) => c.json({ error: 'No encontrado' }, 404))

/* ------------------------------------------------------------------ */
/* Auth helpers                                                        */
/* ------------------------------------------------------------------ */

function jwtSecret(c: any) {
  // En Cloudflare, el secret llega como binding del worker (Pages secret).
  // En dev, se resuelve desde el runtimeConfig de Nitro.
  const envSecret =
    c.env?.JWT_SECRET || (globalThis as any).__env__?.JWT_SECRET || undefined
  const secret = envSecret || useRuntimeConfig().jwtSecret || 'dq-boutique-dev-secret-2026'
  // Producción: presencia del runtime Cloudflare (__env__) o NODE_ENV=production.
  const isProd = !!c.env || !!((globalThis as any).__env__) || process.env.NODE_ENV === 'production'
  const usedDefault = secret === 'dq-boutique-dev-secret-2026'
  if (isProd && usedDefault) {
    console.warn('[hono] ⚠️ JWT_SECRET no configurado en producción. Añádelo como secret de Cloudflare Pages.')
  }
  return new TextEncoder().encode(secret)
}

/* Protección básica contra fuerza bruta en el login */
const loginAttempts = new Map<string, { count: number; lockUntil: number }>()
const MAX_ATTEMPTS = 6
const LOCK_MS = 15 * 60 * 1000

function checkLoginLock(key: string) {
  const attempt = loginAttempts.get(key)
  if (attempt && attempt.lockUntil > Date.now()) {
    const mins = Math.ceil((attempt.lockUntil - Date.now()) / 60000)
    return `Demasiados intentos fallidos. Intenta de nuevo en ${mins} min.`
  }
  return null
}

function registerLoginFailure(key: string) {
  const attempt = loginAttempts.get(key) || { count: 0, lockUntil: 0 }
  attempt.count += 1
  if (attempt.count >= MAX_ATTEMPTS) {
    attempt.lockUntil = Date.now() + LOCK_MS
    attempt.count = 0
  }
  loginAttempts.set(key, attempt)
}

async function signToken(c: any, payload: Record<string, unknown>) {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(jwtSecret(c))
}

function getToken(c: any): string | null {
  const header = c.req.header('authorization')?.replace(/^Bearer\s+/i, '')
  return header || getCookie(c, 'dq_token') || null
}

async function requireAdmin(c: any, next: () => Promise<void>) {
  const token = getToken(c)
  if (!token) return c.json({ error: 'No autorizado' }, 401)
  try {
    const { payload } = await jwtVerify(token, jwtSecret(c))
    if (payload.role !== 'admin') return c.json({ error: 'Acceso denegado' }, 403)
    c.set('user', payload)
    await next()
  } catch {
    return c.json({ error: 'Sesión inválida o expirada' }, 401)
  }
}

/* ------------------------------------------------------------------ */
/* Salud                                                               */
/* ------------------------------------------------------------------ */

app.get('/health', (c) => c.json({ ok: true }))

/* ------------------------------------------------------------------ */
/* Productos públicos                                                  */
/* ------------------------------------------------------------------ */

app.get('/products', async (c) => {
  const db = await useDb(c)
  const q = c.req.query('q')?.trim() || ''
  const category = c.req.query('category') || ''
  const line = c.req.query('line') || ''
  const featured = c.req.query('featured') || ''
  const sort = c.req.query('sort') || ''
  const limit = Math.min(100, Math.max(1, Number(c.req.query('limit')) || 100))
  const offset = Math.max(0, Number(c.req.query('offset')) || 0)

  const where: string[] = ['active = 1']
  const params: unknown[] = []
  if (q) {
    where.push('(name LIKE ? OR description LIKE ? OR line LIKE ?)')
    const like = `%${q}%`
    params.push(like, like, like)
  }
  if (category) {
    where.push('category = ?')
    params.push(category)
  }
  if (line) {
    where.push('line = ?')
    params.push(line)
  }
  if (featured === '1') where.push('featured = 1')

  const orderBy: Record<string, string> = {
    price_asc: 'price ASC',
    price_desc: 'price DESC',
    newest: 'id DESC',
    name: 'name ASC',
  }
  const sql = `SELECT * FROM products WHERE ${where.join(' AND ')} ORDER BY ${
    orderBy[sort] || 'featured DESC, id ASC'
  } LIMIT ? OFFSET ?`
  const rowsRes = await db.prepare(sql).bind(...params, limit, offset).all()
  const totalRes = await db
    .prepare(`SELECT COUNT(*) AS n FROM products WHERE ${where.join(' AND ')}`)
    .bind(...params)
    .first()

  return c.json({ items: (rowsRes.results as ProductRow[]).map(rowToProduct), total: Number(totalRes?.n || 0) })
})

app.get('/products/:slug', async (c) => {
  const db = await useDb(c)
  const row = await db
    .prepare('SELECT * FROM products WHERE slug = ? AND active = 1')
    .bind(c.req.param('slug'))
    .first()
  if (!row) return c.json({ error: 'Producto no encontrado' }, 404)
  return c.json(rowToProduct(row))
})

/* ------------------------------------------------------------------ */
/* Categorías                                                          */
/* ------------------------------------------------------------------ */

const CAT_META: Record<string, { name: string; emoji: string; blurb: string }> = {
  belleza: {
    name: 'Belleza',
    emoji: '💄',
    blurb: 'Rituales de cuidado facial con la ciencia de Artistry™.',
  },
  hogar: {
    name: 'Hogar',
    emoji: '🧺',
    blurb: 'Limpieza concentrada y efectiva para toda tu casa.',
  },
  'cuidado-personal': {
    name: 'Cuidado Personal',
    emoji: '🧖‍♀️',
    blurb: 'Cabello, sonrisa y piel con Satinique, Glister y G&H.',
  },
}

app.get('/categories', async (c) => {
  const db = await useDb(c)
  const rowsRes = await db
    .prepare('SELECT category, COUNT(*) AS count FROM products WHERE active = 1 GROUP BY category')
    .all()
  const rows = rowsRes.results as Array<{ category: string; count: number }>
  const categories = []
  for (const r of rows) {
    const linesRes = await db
      .prepare("SELECT DISTINCT line FROM products WHERE active = 1 AND category = ? AND line != '' ORDER BY line")
      .bind(r.category)
      .all()
    const meta = CAT_META[r.category] || { name: r.category, emoji: '🛍️', blurb: '' }
    categories.push({
      slug: r.category,
      name: meta.name,
      emoji: meta.emoji,
      blurb: meta.blurb,
      count: r.count,
      lines: (linesRes.results as Array<{ line: string }>).map((l) => l.line),
    })
  }
  return c.json(categories)
})

/* ------------------------------------------------------------------ */
/* Pedidos (público: registro del checkout)                            */
/* ------------------------------------------------------------------ */

app.post('/orders', async (c) => {
  const db = await useDb(c)
  let body: any
  try {
    body = await c.req.json()
  } catch {
    return c.json({ error: 'Cuerpo inválido' }, 400)
  }
  const name = String(body.name || '').trim()
  const phone = String(body.phone || '').trim()
  const city = String(body.city || '').trim()
  const note = String(body.note || '').trim()
  const items = Array.isArray(body.items) ? body.items : []

  if (!name || !phone || items.length === 0) {
    return c.json({ error: 'Nombre, teléfono y al menos un producto son requeridos' }, 400)
  }

  const stmt = db.prepare('SELECT id, slug, name, price, size, emoji FROM products WHERE slug = ? AND active = 1')
  const resolved: Array<Record<string, unknown>> = []
  let total = 0
  for (const item of items) {
    const p = (await stmt.bind(String(item.slug || '')).first()) as ProductRow | undefined
    if (!p) continue
    const qty = Math.max(1, Math.min(99, Number(item.qty) || 1))
    resolved.push({ slug: p.slug, name: p.name, price: p.price, size: p.size, emoji: p.emoji, qty })
    total += p.price * qty
  }
  if (resolved.length === 0) return c.json({ error: 'Productos no válidos' }, 400)

  const result = await db
    .prepare(
      `INSERT INTO orders (customer_name, customer_phone, customer_city, customer_note, items_json, total, status)
       VALUES (?, ?, ?, ?, ?, ?, 'nuevo')`
    )
    .bind(name, phone, city, note, JSON.stringify(resolved), total)
    .run()

  return c.json({ ok: true, id: Number(result.meta?.last_row_id || 0), total }, 201)
})

/* ------------------------------------------------------------------ */
/* Configuración pública (usada por el cliente para WhatsApp)          */
/* ------------------------------------------------------------------ */

app.get('/settings/public', async (c) => {
  const db = await useDb(c)
  return c.json({
    whatsappNumber: await getSetting(db, 'whatsapp_number'),
    storeName: await getSetting(db, 'store_name'),
    welcomeMessage: await getSetting(db, 'welcome_message'),
  })
})

/* ------------------------------------------------------------------ */
/* Autenticación                                                       */
/* ------------------------------------------------------------------ */

app.post('/auth/login', async (c) => {
  const db = await useDb(c)
  let body: any
  try {
    body = await c.req.json()
  } catch {
    return c.json({ error: 'Cuerpo inválido' }, 400)
  }
  const username = String(body.username || '').trim()
  const password = String(body.password || '')
  const lockKey = `${username}:${c.req.header('x-forwarded-for') || c.req.header('x-real-ip') || 'local'}`
  const lockMsg = checkLoginLock(lockKey)
  if (lockMsg) return c.json({ error: lockMsg }, 429)

  const user = (await db
    .prepare('SELECT * FROM users WHERE username = ?')
    .bind(username)
    .first()) as
    | { id: number; username: string; password_hash: string; name: string }
    | undefined
  if (!user || !(await verifyPassword(password, user.password_hash))) {
    registerLoginFailure(lockKey)
    return c.json({ error: 'Credenciales inválidas' }, 401)
  }
  loginAttempts.delete(lockKey)
  const token = await signToken(c, { sub: String(user.id), username: user.username, role: 'admin', name: user.name })
  setCookie(c, 'dq_token', token, {
    httpOnly: true,
    sameSite: 'Lax',
    secure: c.req.url.startsWith('https://'),
    maxAge: 60 * 60 * 24 * 7,
    path: '/',
  })
  return c.json({ user: { id: user.id, username: user.username, name: user.name } })
})

app.post('/auth/logout', (c) => {
  deleteCookie(c, 'dq_token', { path: '/' })
  return c.json({ ok: true })
})

app.get('/auth/me', async (c) => {
  const token = getToken(c)
  if (!token) return c.json({ user: null })
  try {
    const { payload } = await jwtVerify(token, jwtSecret(c))
    return c.json({ user: { id: payload.sub, username: payload.username, name: payload.name } })
  } catch {
    return c.json({ user: null })
  }
})

/* ------------------------------------------------------------------ */
/* Panel de administración                                             */
/* ------------------------------------------------------------------ */

const admin = new Hono()
admin.use('*', requireAdmin)

const ORDER_STATUSES = ['nuevo', 'en_proceso', 'enviado', 'entregado', 'cancelado']

admin.get('/stats', async (c) => {
  const db = await useDb(c)
  const products = (await db.prepare('SELECT COUNT(*) AS n FROM products').first()) as { n: number }
  const active = (await db.prepare('SELECT COUNT(*) AS n FROM products WHERE active = 1').first()) as { n: number }
  const orders = (await db.prepare('SELECT COUNT(*) AS n FROM orders').first()) as { n: number }
  const revenue = (await db
    .prepare("SELECT COALESCE(SUM(total),0) AS n FROM orders WHERE status != 'cancelado'")
    .first()) as { n: number }
  const byStatus = {} as Record<string, number>
  for (const s of ORDER_STATUSES) {
    const row = (await db.prepare('SELECT COUNT(*) AS n FROM orders WHERE status = ?').bind(s).first()) as {
      n: number
    }
    byStatus[s] = row.n
  }
  const recentRes = await db.prepare('SELECT * FROM orders ORDER BY id DESC LIMIT 6').all()
  const recent = recentRes.results as Array<Record<string, any>>
  return c.json({
    products: { total: products.n, active: active.n },
    orders: { total: orders.n, ...byStatus },
    revenue: revenue.n,
    recent: recent.map((r) => ({ ...r, items: JSON.parse(r.items_json || '[]') })),
  })
})

admin.get('/products', async (c) => {
  const db = await useDb(c)
  const q = c.req.query('q')?.trim() || ''
  const category = c.req.query('category') || ''
  const where: string[] = []
  const params: unknown[] = []
  if (q) {
    where.push('(name LIKE ? OR line LIKE ?)')
    const like = `%${q}%`
    params.push(like, like)
  }
  if (category) {
    where.push('category = ?')
    params.push(category)
  }
  const sql = `SELECT * FROM products ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY id DESC`
  const res = await db.prepare(sql).bind(...params).all()
  return c.json({ items: (res.results as ProductRow[]).map(rowToProduct) })
})

admin.get('/products/:id', async (c) => {
  const db = await useDb(c)
  const row = await db
    .prepare('SELECT * FROM products WHERE id = ?')
    .bind(Number(c.req.param('id')))
    .first()
  if (!row) return c.json({ error: 'Producto no encontrado' }, 404)
  return c.json(rowToProduct(row))
})

admin.post('/products', async (c) => {
  const db = await useDb(c)
  let body: any
  try {
    body = await c.req.json()
  } catch {
    return c.json({ error: 'Cuerpo inválido' }, 400)
  }
  const name = String(body.name || '').trim()
  const price = Number(body.price)
  if (!name || !Number.isFinite(price) || price <= 0) {
    return c.json({ error: 'Nombre y precio válido son requeridos' }, 400)
  }
  const base = slugify(name)
  let slug = base
  let n = 2
  while (await db.prepare('SELECT id FROM products WHERE slug = ?').bind(slug).first()) {
    slug = `${base}-${n++}`
  }
  const gradient = Array.isArray(body.gradient) ? JSON.stringify(body.gradient.slice(0, 2)) : '[]'
  const result = await db
    .prepare(
      `INSERT INTO products (slug, name, description, price, category, line, size, emoji, gradient, image, featured, active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .bind(
      slug,
      name,
      String(body.description || ''),
      price,
      String(body.category || 'belleza'),
      String(body.line || ''),
      String(body.size || ''),
      String(body.emoji || '🛍️'),
      gradient,
      String(body.image || ''),
      body.featured ? 1 : 0,
      body.active === false ? 0 : 1
    )
    .run()
  return c.json({ ok: true, id: Number(result.meta?.last_row_id || 0), slug }, 201)
})

admin.put('/products/:id', async (c) => {
  const db = await useDb(c)
  const id = Number(c.req.param('id'))
  const row = (await db.prepare('SELECT * FROM products WHERE id = ?').bind(id).first()) as ProductRow | undefined
  if (!row) return c.json({ error: 'Producto no encontrado' }, 404)
  let body: any
  try {
    body = await c.req.json()
  } catch {
    return c.json({ error: 'Cuerpo inválido' }, 400)
  }
  const name = String(body.name || row.name).trim()
  const price = Number(body.price ?? row.price)
  if (!name || !Number.isFinite(price) || price <= 0) {
    return c.json({ error: 'Nombre y precio válido son requeridos' }, 400)
  }
  let slug = row.slug
  if (name !== row.name) {
    const base = slugify(name)
    slug = base
    let n = 2
    while (
      await db.prepare('SELECT id FROM products WHERE slug = ? AND id != ?').bind(slug, id).first()
    ) {
      slug = `${base}-${n++}`
    }
  }
  let gradientJson = row.gradient
  if (Array.isArray(body.gradient)) {
    gradientJson = JSON.stringify(body.gradient.slice(0, 2))
  }
  await db
    .prepare(
      `UPDATE products SET slug = ?, name = ?, description = ?, price = ?, category = ?, line = ?, size = ?,
       emoji = ?, gradient = ?, image = ?, featured = ?, active = ?, updated_at = datetime('now') WHERE id = ?`
    )
    .bind(
      slug,
      name,
      String(body.description ?? row.description),
      price,
      String(body.category ?? row.category),
      String(body.line ?? row.line),
      String(body.size ?? row.size),
      String(body.emoji ?? row.emoji),
      gradientJson,
      String(body.image ?? row.image),
      body.featured === undefined ? row.featured : body.featured ? 1 : 0,
      body.active === undefined ? row.active : body.active ? 1 : 0,
      id
    )
    .run()
  const updated = (await db.prepare('SELECT * FROM products WHERE id = ?').bind(id).first()) as ProductRow
  return c.json(rowToProduct(updated))
})

admin.delete('/products/:id', async (c) => {
  const db = await useDb(c)
  const id = Number(c.req.param('id'))
  const result = await db.prepare('DELETE FROM products WHERE id = ?').bind(id).run()
  if (Number(result.meta?.changes || 0) === 0) return c.json({ error: 'Producto no encontrado' }, 404)
  return c.json({ ok: true })
})

admin.get('/orders', async (c) => {
  const db = await useDb(c)
  const status = c.req.query('status') || ''
  const res = status
    ? await db.prepare('SELECT * FROM orders WHERE status = ? ORDER BY id DESC').bind(status).all()
    : await db.prepare('SELECT * FROM orders ORDER BY id DESC').all()
  const rows = res.results as Array<Record<string, any>>
  return c.json({
    items: rows.map((r) => ({ ...r, items: JSON.parse(r.items_json || '[]') })),
  })
})

admin.patch('/orders/:id', async (c) => {
  const db = await useDb(c)
  const id = Number(c.req.param('id'))
  let body: any
  try {
    body = await c.req.json()
  } catch {
    return c.json({ error: 'Cuerpo inválido' }, 400)
  }
  if (!ORDER_STATUSES.includes(String(body.status))) {
    return c.json({ error: 'Estado no válido' }, 400)
  }
  const result = await db
    .prepare('UPDATE orders SET status = ? WHERE id = ?')
    .bind(String(body.status), id)
    .run()
  if (Number(result.meta?.changes || 0) === 0) return c.json({ error: 'Pedido no encontrado' }, 404)
  return c.json({ ok: true })
})

admin.get('/settings', async (c) => {
  const db = await useDb(c)
  return c.json({
    whatsappNumber: await getSetting(db, 'whatsapp_number'),
    storeName: await getSetting(db, 'store_name'),
    welcomeMessage: await getSetting(db, 'welcome_message'),
  })
})

admin.put('/settings', async (c) => {
  const db = await useDb(c)
  let body: any
  try {
    body = await c.req.json()
  } catch {
    return c.json({ error: 'Cuerpo inválido' }, 400)
  }
  if (body.whatsappNumber !== undefined) await setSetting(db, 'whatsapp_number', String(body.whatsappNumber).trim())
  if (body.storeName !== undefined) await setSetting(db, 'store_name', String(body.storeName).trim())
  if (body.welcomeMessage !== undefined) await setSetting(db, 'welcome_message', String(body.welcomeMessage).trim())
  return c.json({
    whatsappNumber: await getSetting(db, 'whatsapp_number'),
    storeName: await getSetting(db, 'store_name'),
    welcomeMessage: await getSetting(db, 'welcome_message'),
  })
})

admin.post('/password', async (c) => {
  const db = await useDb(c)
  let body: any
  try {
    body = await c.req.json()
  } catch {
    return c.json({ error: 'Cuerpo inválido' }, 400)
  }
  const username = (c.get('user') as any)?.username
  const user = (await db
    .prepare('SELECT * FROM users WHERE username = ?')
    .bind(username)
    .first()) as
    | { id: number; password_hash: string }
    | undefined
  if (!user) return c.json({ error: 'Usuario no encontrado' }, 404)
  if (!(await verifyPassword(String(body.currentPassword || ''), user.password_hash))) {
    return c.json({ error: 'La contraseña actual es incorrecta' }, 400)
  }
  const next = String(body.newPassword || '')
  if (next.length < 6) return c.json({ error: 'La nueva contraseña debe tener al menos 6 caracteres' }, 400)
  await db
    .prepare('UPDATE users SET password_hash = ? WHERE id = ?')
    .bind(await hashPassword(next), user.id)
    .run()
  return c.json({ ok: true })
})

app.route('/admin', admin)

export default app
