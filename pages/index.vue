<script setup lang="ts">
useHead({
  title: 'Daniela Quintero Boutique — Belleza, Hogar y Cuidado Personal',
  meta: [
    {
      name: 'description',
      content:
        'Catálogo virtual de productos de belleza, hogar y cuidado personal. Elige tus favoritos y pide fácil por WhatsApp.',
    },
  ],
})

const { data: featured } = await useAsyncData('featured-products', () =>
  $fetch('/api/products', { query: { featured: 1, limit: 8 } })
)
const { data: categories } = await useAsyncData('landing-categories', () => $fetch('/api/categories'))

const { settings, waLink } = useStoreSettings()

const heroEmojis = ['💄', '🧴', '🌿', '✨', '🧺', '🧖‍♀️']
const brands = ['Artistry™', 'Nutrilite™', 'Satinique™', 'Glister™', 'G&H™', 'SA8™', 'L.O.C.™', 'DishDrops™', 'Pursue™']

const steps = [
  { icon: '🛒', title: '1. Elige tus productos', text: 'Explora el catálogo y agrega al carrito todo lo que necesites.' },
  { icon: '🧾', title: '2. Arma tu pedido', text: 'Revisa cantidades y totales, y deja tus datos de contacto.' },
  { icon: '💬', title: '3. Pide por WhatsApp', text: 'Tu pedido se envía listo por WhatsApp para confirmar envío y pago.' },
]
</script>

<template>
  <div>
    <!-- ============ HERO ============ -->
    <section class="hero">
      <div class="container hero-inner">
        <div class="hero-copy fade-up">
          <span class="eyebrow">Catálogo 2026 · Colombia</span>
          <h1>
            Belleza, hogar y bienestar
            <em>a un mensaje</em> de distancia
          </h1>
          <p class="hero-sub">
            Productos premium de Artistry™, Satinique™, Glister™ y más. Elige tu favorito,
            arma tu carrito y pide cómodamente por WhatsApp.
          </p>
          <div class="hero-cta">
            <NuxtLink to="/productos" class="btn btn--lg">
              Explorar catálogo
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </NuxtLink>
            <a :href="waLink(settings.welcomeMessage)" target="_blank" rel="noopener" class="btn btn--wa btn--lg">
              Pide por WhatsApp
            </a>
          </div>
          <div class="hero-stats">
            <div class="stat"><strong>{{ (featured?.total ?? 66) > 0 ? '66+' : '66+' }}</strong><span>productos</span></div>
            <div class="stat"><strong>2026</strong><span>catálogo vigente</span></div>
            <div class="stat"><strong>100%</strong><span>garantía de satisfacción</span></div>
          </div>
        </div>

        <div class="hero-art" aria-hidden="true">
          <div class="hero-orbit">
            <span v-for="(e, i) in heroEmojis" :key="e" class="bubble" :class="`b-${i}`" :style="{ animationDelay: `${i * 0.55}s` }">
              {{ e }}
            </span>
          </div>
          <div class="hero-card">
            <span class="hc-emoji">🛍️</span>
            <span class="hc-title">Pedidos por WhatsApp</span>
          </div>
        </div>
      </div>
    </section>

    <!-- ============ MARQUES ============ -->
    <div class="marquee" aria-hidden="true">
      <div class="marquee-track">
        <template v-for="n in 2" :key="n">
          <span v-for="b in brands" :key="b + n" class="mq-item">{{ b }}</span>
        </template>
      </div>
    </div>

    <!-- ============ CATEGORÍAS ============ -->
    <section class="section">
      <div class="container">
        <div class="section-head">
          <div>
            <span class="eyebrow">Categorías</span>
            <h2>¿Qué necesitas hoy?</h2>
          </div>
          <p>Explora cada línea del catálogo y encuentra justo lo que buscas.</p>
        </div>

        <div v-if="categories" class="grid grid--cats">
          <NuxtLink
            v-for="(cat, i) in categories"
            :key="cat.slug"
            :to="`/productos?categoria=${cat.slug}`"
            class="cat-card fade-up"
            :style="{ animationDelay: `${i * 120}ms` }"
          >
            <div class="cat-media"><span class="cat-emoji">{{ cat.emoji }}</span></div>
            <div class="cat-body">
              <h3>{{ cat.name }}</h3>
              <p>{{ cat.blurb }}</p>
              <div class="cat-foot">
                <span class="cat-count">{{ cat.count }} productos</span>
                <span class="cat-link">Explorar →</span>
              </div>
            </div>
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- ============ DESTACADOS ============ -->
    <section class="section section--tint">
      <div class="container">
        <div class="section-head">
          <div>
            <span class="eyebrow">Favoritos</span>
            <h2>Los más pedidos</h2>
          </div>
          <NuxtLink to="/productos" class="btn btn--outline">Ver todo el catálogo</NuxtLink>
        </div>

        <div v-if="featured" class="grid grid--products">
          <ProductCard v-for="(p, i) in featured.items" :key="p.id" :product="p" :index="i" />
        </div>
      </div>
    </section>

    <!-- ============ CÓMO COMPRAR ============ -->
    <section class="section">
      <div class="container">
        <div class="section-head text-center" style="justify-content: center">
          <div>
            <span class="eyebrow" style="justify-content: center">Fácil y rápido</span>
            <h2>¿Cómo comprar?</h2>
          </div>
        </div>
        <div class="steps">
          <div v-for="(s, i) in steps" :key="s.title" class="step fade-up" :style="{ animationDelay: `${i * 130}ms` }">
            <div class="step-icon">{{ s.icon }}</div>
            <h3>{{ s.title }}</h3>
            <p>{{ s.text }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- ============ BANNER WHATSAPP ============ -->
    <section class="section" style="padding-top: 0">
      <div class="container">
        <div class="wa-banner">
          <div>
            <span class="eyebrow" style="color: #ffe9d2">¿Dudas o quieres un pedido personalizado?</span>
            <h2>Te respondemos directo por WhatsApp</h2>
            <p>Asesoría, disponibilidad y envíos a todo el país.</p>
          </div>
          <a :href="waLink(settings.welcomeMessage)" target="_blank" rel="noopener" class="btn btn--wa btn--lg">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" /></svg>
            Chatear ahora
          </a>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
/* ---------- Hero ---------- */
.hero {
  position: relative;
  overflow: hidden;
  background:
    radial-gradient(900px 500px at 85% -10%, rgba(201, 134, 134, 0.22), transparent 60%),
    radial-gradient(700px 480px at 0% 110%, rgba(185, 138, 78, 0.16), transparent 55%),
    var(--bg);
  padding: 76px 0 72px;
}
.hero-inner {
  display: grid;
  grid-template-columns: 1.05fr 0.95fr;
  gap: 48px;
  align-items: center;
}
.hero-copy h1 {
  font-size: clamp(40px, 5.4vw, 64px);
  line-height: 1.08;
  margin-bottom: 22px;
}
.hero-copy h1 em {
  font-style: italic;
  color: var(--rose-deep);
}
.hero-sub {
  font-size: 17.5px;
  max-width: 480px;
  margin-bottom: 30px;
}
.hero-cta {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  margin-bottom: 44px;
}
.hero-stats {
  display: flex;
  gap: 34px;
}
.stat {
  display: flex;
  flex-direction: column;
}
.stat strong {
  font-family: var(--font-serif);
  font-size: 27px;
  color: var(--ink);
}
.stat span {
  font-size: 12.5px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--ink-faint);
}

.hero-art {
  position: relative;
  display: grid;
  place-items: center;
}
.hero-orbit {
  position: relative;
  width: min(440px, 78vw);
  height: min(440px, 78vw);
}
.bubble {
  position: absolute;
  display: grid;
  place-items: center;
  width: 96px;
  height: 96px;
  font-size: 44px;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 28px;
  box-shadow: var(--shadow);
  animation: floaty 6s ease-in-out infinite;
  --rot: 0deg;
}
.b-0 { top: 2%; left: 8%; --rot: -8deg; }
.b-1 { top: -4%; right: 12%; --rot: 7deg; animation-delay: 0.6s; }
.b-2 { top: 34%; left: -2%; --rot: 6deg; animation-delay: 1.2s; }
.b-3 { top: 38%; right: -2%; --rot: -6deg; animation-delay: 1.8s; }
.b-4 { bottom: 0; left: 16%; --rot: -5deg; animation-delay: 2.4s; }
.b-5 { bottom: 6%; right: 8%; --rot: 8deg; animation-delay: 3s; }
.hero-card {
  position: absolute;
  inset: 24%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background: linear-gradient(135deg, var(--rose), var(--gold));
  border-radius: 50%;
  color: #fff;
  text-align: center;
  box-shadow: 0 24px 60px rgba(201, 134, 134, 0.45);
}
.hc-emoji {
  font-size: 52px;
}
.hc-title {
  font-family: var(--font-serif);
  font-size: 19px;
  padding-inline: 26px;
  line-height: 1.2;
}

/* ---------- Marques ---------- */
.marquee {
  overflow: hidden;
  border-block: 1px solid var(--line);
  background: var(--surface);
  padding: 18px 0;
}
.mq-item {
  font-family: var(--font-serif);
  font-size: 20px;
  color: var(--ink-soft);
  padding-inline: 30px;
  white-space: nowrap;
  opacity: 0.75;
}

/* ---------- Categorías ---------- */
.cat-card {
  display: flex;
  flex-direction: column;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--radius-lg);
  overflow: hidden;
  transition: transform 0.35s var(--ease), box-shadow 0.35s var(--ease);
}
.cat-card:hover {
  transform: translateY(-6px);
  box-shadow: var(--shadow-lg);
}
.cat-media {
  display: grid;
  place-items: center;
  height: 190px;
  background:
    radial-gradient(circle at 70% 20%, rgba(255, 255, 255, 0.5), transparent 45%),
    linear-gradient(135deg, var(--cat-a, #f7d9d3), var(--cat-b, #fbece5));
}
.cat-emoji {
  font-size: 74px;
  filter: drop-shadow(0 10px 20px rgba(43, 33, 28, 0.14));
  transition: transform 0.4s var(--ease);
}
.cat-card:hover .cat-emoji {
  transform: scale(1.15) rotate(-6deg);
}
.cat-body {
  padding: 22px 24px 24px;
}
.cat-body h3 {
  font-size: 25px;
  margin-bottom: 8px;
}
.cat-body p {
  font-size: 14.5px;
  min-height: 44px;
}
.cat-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid var(--line);
}
.cat-count {
  font-size: 13px;
  color: var(--ink-faint);
}
.cat-link {
  font-weight: 600;
  font-size: 14px;
  color: var(--rose-deep);
}

/* ---------- Pasos ---------- */
.steps {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 26px;
}
.step {
  text-align: center;
  padding: 38px 28px;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  transition: transform 0.3s var(--ease), box-shadow 0.3s var(--ease);
}
.step:hover {
  transform: translateY(-5px);
  box-shadow: var(--shadow);
}
.step-icon {
  display: grid;
  place-items: center;
  width: 74px;
  height: 74px;
  margin: 0 auto 20px;
  font-size: 34px;
  border-radius: 24px;
  background: var(--rose-faint);
  transition: transform 0.35s var(--ease);
}
.step:hover .step-icon {
  transform: rotate(-8deg) scale(1.08);
}
.step h3 {
  font-size: 21px;
  margin-bottom: 10px;
}
.step p {
  font-size: 14.5px;
}

/* ---------- Banner WhatsApp ---------- */
.wa-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 30px;
  flex-wrap: wrap;
  padding: 46px 52px;
  border-radius: var(--radius-lg);
  background:
    radial-gradient(600px 300px at 100% 0%, rgba(37, 211, 102, 0.22), transparent 60%),
    linear-gradient(120deg, #3b2a20, #241b16);
  color: #fff;
}
.wa-banner h2 {
  color: #fff;
  font-size: clamp(26px, 3.4vw, 38px);
  margin-bottom: 8px;
}
.wa-banner p {
  color: #c9bbb0;
}

@media (max-width: 960px) {
  .hero-inner {
    grid-template-columns: 1fr;
  }
  .hero-art {
    display: none;
  }
  .steps {
    grid-template-columns: 1fr;
  }
  .hero-stats {
    gap: 22px;
  }
}
</style>
