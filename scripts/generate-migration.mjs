// Genera migrations/0001_init.sql (esquema + 66 productos + usuario admin).
// Uso: npm run generate:migration
// Variables de entorno opcionales: ADMIN_USER, ADMIN_PASS
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = join(__dirname, '..')

const seed = JSON.parse(
  readFileSync(join(root, 'server', 'data', 'seed.json'), 'utf-8')
)

// Mismas paletas que scripts/generate-images.mjs para que los degradados
// coincidan con las imágenes SVG ya generadas.
const PALETTES = {
  belleza: [
    ['#f7d9d3', '#fbece5'],
    ['#fbe3cf', '#fdf3e6'],
    ['#ecdae1', '#f8edf1'],
    ['#e9cbcc', '#f7e5e2'],
    ['#f0e2cf', '#faf2e4'],
  ],
  hogar: [
    ['#d9ede4', '#eff8f3'],
    ['#cfe7e9', '#ebf4f5'],
    ['#e6e4de', '#f5f3ee'],
    ['#d8e7f1', '#eff6fa'],
    ['#efe3d0', '#faf3e6'],
  ],
  'cuidado-personal': [
    ['#e4e0f3', '#f2f0f9'],
    ['#f8ddda', '#fdeeee'],
    ['#dfe9d9', '#f1f6ed'],
    ['#d8e7f1', '#eff6fa'],
    ['#fbe3cf', '#fdf3e6'],
  ],
}

function slugify(input) {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/™/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

// Escapa comillas simples para SQL (doblar '').
function esc(v) {
  return String(v).replace(/'/g, "''")
}

// Hash PBKDF2 (Web Crypto, compatible con Node y Workers). Mismo formato
// que server/db.ts: pbkdf2:<iterations>:<saltHex>:<hashHex>
async function pbkdf2Hash(password) {
  const iterations = 100_000
  const salt = new Uint8Array(16)
  crypto.getRandomValues(salt)
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, [
    'deriveBits',
  ])
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations },
    key,
    512
  )
  const hex = (bytes) => Array.from(bytes).map((b) => b.toString(16).padStart(2, '0')).join('')
  return `pbkdf2:${iterations}:${hex(salt)}:${hex(new Uint8Array(bits))}`
}

const ADMIN_USER = process.env.ADMIN_USER || 'admin'
const ADMIN_PASS = process.env.ADMIN_PASS || 'admin123'

const adminHash = await pbkdf2Hash(ADMIN_PASS)

const lines = []
lines.push(`-- Migración inicial: esquema + catálogo 2026 (${seed.length} productos) + admin`)
lines.push(`-- Generada automáticamente con: npm run generate:migration`)
lines.push('')
lines.push('CREATE TABLE IF NOT EXISTS products (')
lines.push('  id INTEGER PRIMARY KEY AUTOINCREMENT,')
lines.push('  slug TEXT NOT NULL UNIQUE,')
lines.push('  name TEXT NOT NULL,')
lines.push('  description TEXT NOT NULL DEFAULT \'\',')
lines.push('  price INTEGER NOT NULL DEFAULT 0,')
lines.push('  category TEXT NOT NULL DEFAULT \'belleza\',')
lines.push('  line TEXT NOT NULL DEFAULT \'\',')
lines.push('  size TEXT NOT NULL DEFAULT \'\',')
lines.push('  emoji TEXT NOT NULL DEFAULT \'🛍️\',')
lines.push('  gradient TEXT NOT NULL DEFAULT \'[]\',')
lines.push('  image TEXT NOT NULL DEFAULT \'\',')
lines.push('  featured INTEGER NOT NULL DEFAULT 0,')
lines.push('  active INTEGER NOT NULL DEFAULT 1,')
lines.push('  created_at TEXT NOT NULL DEFAULT (datetime(\'now\')),')
lines.push('  updated_at TEXT NOT NULL DEFAULT (datetime(\'now\'))')
lines.push(');')
lines.push('')
lines.push('CREATE TABLE IF NOT EXISTS users (')
lines.push('  id INTEGER PRIMARY KEY AUTOINCREMENT,')
lines.push('  username TEXT NOT NULL UNIQUE,')
lines.push('  password_hash TEXT NOT NULL,')
lines.push('  name TEXT NOT NULL DEFAULT \'\',')
lines.push('  created_at TEXT NOT NULL DEFAULT (datetime(\'now\'))')
lines.push(');')
lines.push('')
lines.push('CREATE TABLE IF NOT EXISTS orders (')
lines.push('  id INTEGER PRIMARY KEY AUTOINCREMENT,')
lines.push('  customer_name TEXT NOT NULL,')
lines.push('  customer_phone TEXT NOT NULL,')
lines.push('  customer_city TEXT NOT NULL DEFAULT \'\',')
lines.push('  customer_note TEXT NOT NULL DEFAULT \'\',')
lines.push('  items_json TEXT NOT NULL DEFAULT \'[]\',')
lines.push('  total INTEGER NOT NULL DEFAULT 0,')
lines.push('  status TEXT NOT NULL DEFAULT \'nuevo\',')
lines.push('  created_at TEXT NOT NULL DEFAULT (datetime(\'now\'))')
lines.push(');')
lines.push('')
lines.push('CREATE TABLE IF NOT EXISTS settings (')
lines.push('  key TEXT PRIMARY KEY,')
lines.push('  value TEXT NOT NULL DEFAULT \'\'')
lines.push(');')
lines.push('')

// Productos
seed.forEach((p, i) => {
  const slug = slugify(p.name)
  const pal = PALETTES[p.category] || PALETTES.belleza
  const [c1, c2] = pal[i % pal.length]
  const gradient = JSON.stringify([c1, c2])
  lines.push(
    `INSERT INTO products (slug, name, description, price, category, line, size, emoji, gradient, image, featured, active) VALUES ('${esc(slug)}', '${esc(p.name)}', '${esc(p.description || '')}', ${p.price}, '${esc(p.category)}', '${esc(p.line || '')}', '${esc(p.size || '')}', '${esc(p.emoji || '🛍️')}', '${esc(gradient)}', '/img/products/${esc(slug)}.svg', ${p.featured ? 1 : 0}, 1);`
  )
})
lines.push('')

// Usuario admin
lines.push(`INSERT INTO users (username, password_hash, name) VALUES ('${esc(ADMIN_USER)}', '${esc(adminHash)}', 'Administrador');`)
lines.push('')

// Settings por defecto (el resto se resuelve con fallbacks en server/db.ts)
lines.push(`INSERT OR IGNORE INTO settings (key, value) VALUES ('store_name', 'Daniela Quintero Boutique');`)
lines.push('')

const sql = lines.join('\n')
const outDir = join(root, 'migrations')
mkdirSync(outDir, { recursive: true })
const outFile = join(outDir, '0001_init.sql')
writeFileSync(outFile, sql)

console.log(`✅ Migración generada: ${outFile} (${seed.length} productos, admin: ${ADMIN_USER})`)
