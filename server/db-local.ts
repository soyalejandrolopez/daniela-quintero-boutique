/* ------------------------------------------------------------------ */
/* Adaptador local (solo desarrollo): emula la API de D1 sobre         */
/* node:sqlite y aplica la misma migración SQL que usa Cloudflare.     */
/* Este módulo NO se carga en Cloudflare (useDb resuelve el binding).  */
/* ------------------------------------------------------------------ */

import { readFileSync, mkdirSync } from 'node:fs'
import { join, dirname } from 'node:path'

let localDb: ReturnType<typeof createLocalD1> | null = null

export async function getLocalDb() {
  if (localDb) return localDb

  const { DatabaseSync } = await import('node:sqlite')
  const dbPath = process.env.DB_PATH || join(process.cwd(), 'server', 'data', 'store.db')
  mkdirSync(dirname(dbPath), { recursive: true })

  const raw = new DatabaseSync(dbPath)
  raw.exec('PRAGMA journal_mode = WAL;')

  // Aplica la migración compartida (misma SQL que en producción)
  const migrationTable = raw
    .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = '_migrations'")
    .get()
  if (!migrationTable) {
    raw.exec(
      'CREATE TABLE IF NOT EXISTS _migrations (id TEXT PRIMARY KEY, applied_at TEXT NOT NULL)'
    )
    const sql = readFileSync(join(process.cwd(), 'migrations', '0001_init.sql'), 'utf-8')
    raw.exec('BEGIN')
    try {
      raw.exec(sql)
      raw.prepare("INSERT INTO _migrations (id, applied_at) VALUES (?, datetime('now'))").run('0001_init')
      raw.exec('COMMIT')
    } catch (err) {
      raw.exec('ROLLBACK')
      throw err
    }
  }

  localDb = createLocalD1(raw)
  return localDb
}

function createLocalD1(raw: any) {
  return {
    prepare(sql: string) {
      let params: unknown[] = []
      const stmt = {
        bind(...args: unknown[]) {
          params = args
          return stmt
        },
        async all() {
          const results = raw.prepare(sql).all(...params) as Array<Record<string, unknown>>
          return { results }
        },
        async first() {
          const row = raw.prepare(sql).get(...params) as Record<string, unknown> | undefined
          return row ?? null
        },
        async run() {
          const result = raw.prepare(sql).run(...params) as {
            changes: number
            lastInsertRowid: number | bigint
          }
          return { meta: { changes: result.changes, last_row_id: Number(result.lastInsertRowid) } }
        },
      }
      return stmt
    },
  }
}
