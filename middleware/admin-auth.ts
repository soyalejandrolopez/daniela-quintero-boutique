import { getCookie } from 'h3'

const loginUrl = (to: any) => `/login?redirect=${encodeURIComponent(to.fullPath)}`

export default defineNuxtRouteMiddleware(async (to) => {
  // ---- Lado servidor: verifica el JWT desde la cookie httpOnly ----
  // De esta forma /admin nunca renderiza el shell sin sesión: se redirige
  // antes de renderizar, evitando fuga de UI y mismatches de hidratación.
  if (import.meta.server) {
    const event = useRequestEvent()
    if (!event) return navigateTo(loginUrl(to))

    const token = getCookie(event, 'dq_token')
    if (!token) return navigateTo(loginUrl(to))

    try {
      const { jwtVerify } = await import('jose')
      const secret =
        (event.context as any)._platform?.cloudflare?.env?.JWT_SECRET ||
        (globalThis as any).__env__?.JWT_SECRET ||
        useRuntimeConfig().jwtSecret
      const { payload } = await jwtVerify(token, new TextEncoder().encode(secret))
      if (payload.role !== 'admin') return navigateTo(loginUrl(to))
    } catch {
      return navigateTo(loginUrl(to))
    }
    return
  }

  // ---- Lado cliente: usa la sesión ya cargada por useAuth ----
  const { user, refresh } = useAuth()
  if (!user.value) await refresh()
  if (!user.value) return navigateTo(loginUrl(to))
})
