import { toWebRequest } from 'h3'
import app from '../hono'

// Nitro entrega un H3Event; lo convertimos a un Request estándar para Hono.
// En Cloudflare, pasamos el objeto de bindings (env) como 2º argumento para
// que Hono pueda acceder a la base D1 vía c.env.DB. En dev (Node) env es
// undefined y la capa de datos cae al adaptador local.
export default defineEventHandler((event) => {
  const cfEnv = (event.context as any)._platform?.cloudflare?.env
  return app.fetch(toWebRequest(event), cfEnv)
})
