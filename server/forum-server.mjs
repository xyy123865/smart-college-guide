import http from 'node:http'
import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import Database from 'better-sqlite3'

const port = Number(process.env.FORUM_PORT ?? 3100)
const databasePath = resolve(process.env.FORUM_DB ?? './data/forum.sqlite')
const adminToken = process.env.FORUM_ADMIN_TOKEN ?? ''
const retentionDays = Number(process.env.FORUM_RETENTION_DAYS ?? 90)
const maxPosts = Number(process.env.FORUM_MAX_POSTS ?? 10000)
const maxContentLength = 1000
const maxNicknameLength = 32
const rateLimitWindow = 60_000
const rateLimitMax = 5
const attempts = new Map()

mkdirSync(dirname(databasePath), { recursive: true })
const db = new Database(databasePath)
db.pragma('journal_mode = WAL')
db.exec(`
  CREATE TABLE IF NOT EXISTS posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nickname TEXT NOT NULL,
    content TEXT NOT NULL,
    created_at TEXT NOT NULL,
    hidden INTEGER NOT NULL DEFAULT 0
  );
  CREATE INDEX IF NOT EXISTS posts_created_at_idx ON posts(created_at);
`)

const clean = db.transaction(() => {
  db.prepare("DELETE FROM posts WHERE hidden = 0 AND created_at < datetime('now', ?)").run(`-${retentionDays} days`)
  db.prepare(`DELETE FROM posts WHERE id IN (SELECT id FROM posts WHERE hidden = 0 ORDER BY created_at DESC LIMIT -1 OFFSET ?)`).run(maxPosts)
})
clean()

function json(response, status, body) {
  const data = JSON.stringify(body)
  response.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'content-length': Buffer.byteLength(data), 'cache-control': 'no-store' })
  response.end(data)
}

function clientIp(request) {
  return String(request.headers['x-forwarded-for'] ?? request.socket.remoteAddress ?? '').split(',')[0].trim()
}

function allowed(ip) {
  const now = Date.now()
  const recent = (attempts.get(ip) ?? []).filter(time => now - time < rateLimitWindow)
  if (recent.length >= rateLimitMax) return false
  recent.push(now)
  attempts.set(ip, recent)
  return true
}

async function body(request) {
  let raw = ''
  for await (const chunk of request) {
    raw += chunk
    if (raw.length > 16_000) throw new Error('payload too large')
  }
  return JSON.parse(raw || '{}')
}

const listPosts = db.prepare('SELECT id, nickname, content, created_at AS createdAt FROM posts WHERE hidden = 0 ORDER BY id DESC LIMIT 100')
const insertPost = db.prepare('INSERT INTO posts (nickname, content, created_at) VALUES (?, ?, datetime(\'now\'))')

const server = http.createServer(async (request, response) => {
  try {
    if (request.method === 'GET' && request.url === '/api/forum/posts') return json(response, 200, { posts: listPosts.all() })
    if (request.method === 'POST' && request.url === '/api/forum/posts') {
      if (!allowed(clientIp(request))) return json(response, 429, { error: '提交过于频繁，请稍后再试。' })
      const input = await body(request)
      const nickname = String(input.nickname ?? '').trim().slice(0, maxNicknameLength)
      const content = String(input.content ?? '').trim().slice(0, maxContentLength)
      if (!nickname || !content) return json(response, 400, { error: '请填写昵称和留言内容。' })
      if (content.length < 2) return json(response, 400, { error: '留言至少需要 2 个字。' })
      insertPost.run(nickname, content)
      clean()
      return json(response, 201, { ok: true })
    }
    if (request.method === 'DELETE' && request.url?.startsWith('/api/forum/posts/')) {
      if (!adminToken || request.headers.authorization !== `Bearer ${adminToken}`) return json(response, 401, { error: '未授权。' })
      const id = Number(request.url.split('/').at(-1))
      db.prepare('UPDATE posts SET hidden = 1 WHERE id = ?').run(id)
      return json(response, 200, { ok: true })
    }
    json(response, 404, { error: 'Not found' })
  } catch (error) {
    json(response, 400, { error: error instanceof Error ? error.message : '请求失败。' })
  }
})

server.listen(port, '127.0.0.1', () => console.log(`Forum API listening on 127.0.0.1:${port}`))
process.on('SIGTERM', () => { db.close(); server.close(() => process.exit(0)) })
