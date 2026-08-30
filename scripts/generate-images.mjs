// Genera una imagen SVG elegante por cada producto del catálogo.
// Uso: npm run generate:images
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = join(__dirname, '..')

const seed = JSON.parse(
  readFileSync(join(root, 'server', 'data', 'seed.json'), 'utf-8')
)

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

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

const outDir = join(root, 'public', 'img', 'products')
mkdirSync(outDir, { recursive: true })

let count = 0
seed.forEach((p, i) => {
  const slug = slugify(p.name)
  const pal = PALETTES[p.category] || PALETTES.belleza
  const [c1, c2] = pal[i % pal.length]
  const emoji = p.emoji || '🛍️'

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" width="800" height="800" role="img" aria-label="${esc(p.name)}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${c1}"/>
      <stop offset="100%" stop-color="${c2}"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.5" cy="0.42" r="0.55">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.55"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="800" height="800" fill="url(#bg)"/>
  <rect width="800" height="800" fill="url(#glow)"/>
  <circle cx="110" cy="130" r="170" fill="#ffffff" opacity="0.22"/>
  <circle cx="706" cy="650" r="220" fill="#ffffff" opacity="0.16"/>
  <circle cx="672" cy="112" r="64" fill="#ffffff" opacity="0.22"/>
  <text x="400" y="424" font-size="300" text-anchor="middle" dominant-baseline="central">${emoji}</text>
  <circle cx="400" cy="672" r="3" fill="#000000" opacity="0.2"/>
  <text x="400" y="706" font-family="Georgia, 'Times New Roman', serif" font-size="24" letter-spacing="6" fill="#000000" opacity="0.32" text-anchor="middle">DANIELA QUINTERO</text>
</svg>
`
  writeFileSync(join(outDir, `${slug}.svg`), svg)
  count++
})

console.log(`✅ ${count} imágenes generadas en public/img/products`)
