import Database from 'better-sqlite3'
import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'

const path = resolve(process.env.FORUM_DB ?? './data/forum.sqlite')
mkdirSync(dirname(path), { recursive: true })
const db = new Database(path)
const days = Number(process.env.FORUM_RETENTION_DAYS ?? 90)
const max = Number(process.env.FORUM_MAX_POSTS ?? 10000)
await db.backup(`${path}.bak`)
const removedByAge = db.prepare("DELETE FROM posts WHERE hidden = 0 AND created_at < datetime('now', ?)").run(`-${days} days`).changes
const removedByCount = db.prepare(`DELETE FROM posts WHERE id IN (SELECT id FROM posts WHERE hidden = 0 ORDER BY created_at DESC LIMIT -1 OFFSET ?)`).run(max).changes
db.close()
console.log(`Forum cleanup: removed ${removedByAge + removedByCount} posts`)
