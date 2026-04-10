const express = require('express')
const cors = require('cors')
const fs = require('fs')
const path = require('path')

const app = express()
app.use(cors())
app.use(express.json())

const PORT = process.env.PORT || 4000

// simple JSON file persistence for development
const dbFile = path.join(__dirname, 'data.json')

function loadData() {
  try {
    if (fs.existsSync(dbFile)) {
      return JSON.parse(fs.readFileSync(dbFile, 'utf8'))
    }
  } catch (e) {
    console.error('failed to read data file', e)
  }
  // default seed data
  return {
    courses: [
      { id: 1, name: 'DBMS', day: 'Mon', time: '9-10' },
      { id: 2, name: 'OS', day: 'Mon', time: '10-11' },
      { id: 3, name: 'CN', day: 'Tue', time: '9-10' },
      { id: 4, name: 'SE', day: 'Tue', time: '10-11' },
      { id: 5, name: 'AI', day: 'Wed', time: '9-10' },
      { id: 6, name: 'ML', day: 'Wed', time: '10-11' }
    ],
    attendance: [
      { c: 'DBMS', t: 30, a: 26 },
      { c: 'OS', t: 28, a: 22 },
      { c: 'CN', t: 25, a: 20 },
      { c: 'SE', t: 20, a: 18 }
    ],
    marks: [
      { c: 'DBMS', m1: 25, m2: 26, as: 18 },
      { c: 'OS', m1: 22, m2: 20, as: 15 },
      { c: 'CN', m1: 24, m2: 23, as: 17 },
      { c: 'SE', m1: 26, m2: 27, as: 19 }
    ],
    registered: []
  }
}

let dbData = loadData()

function saveData() {
  try {
    fs.writeFileSync(dbFile, JSON.stringify(dbData, null, 2))
  } catch (e) {
    console.error('failed to write data file', e)
  }
}

app.post('/api/login', (req, res) => {
  const { user, password } = req.body || {}
  // Very simple demo auth: admin/admin => admin-token, anything else => demo-token
  if (user === 'admin' && password === 'admin') {
    return res.json({ ok: true, token: 'admin-token', role: 'admin' })
  }
  res.json({ ok: true, token: 'demo-token', role: 'student' })
})

// simple admin auth middleware
function requireAdmin(req, res, next) {
  const auth = req.headers.authorization || ''
  if (auth === 'Bearer admin-token') return next()
  return res.status(403).json({ error: 'admin only' })
}

app.get('/api/courses', (req, res) => {
  res.json(dbData.courses)
})

app.get('/api/registered', (req, res) => {
  res.json(dbData.registered)
})

app.post('/api/register', (req, res) => {
  const { id } = req.body
  if (!id) return res.status(400).json({ error: 'id required' })
  if (!dbData.registered.includes(id)) dbData.registered.push(id)
  saveData()
  res.json({ registered: dbData.registered })
})

app.post('/api/deregister', (req, res) => {
  const { id } = req.body
  if (!id) return res.status(400).json({ error: 'id required' })
  dbData.registered = dbData.registered.filter((i) => i !== id)
  saveData()
  res.json({ registered: dbData.registered })
})

app.get('/api/timetable', (req, res) => {
  res.json(dbData.courses.filter((c) => dbData.registered.includes(c.id)))
})

app.get('/api/attendance', (req, res) => {
  res.json(dbData.attendance)
})

app.get('/api/marks', (req, res) => {
  res.json(dbData.marks)
})

// Admin routes — protected by a very small middleware for demo
app.get('/api/admin/registered', requireAdmin, (req, res) => {
  res.json(dbData.registered)
})

app.post('/api/admin/course', requireAdmin, (req, res) => {
  const { name, day, time } = req.body || {}
  if (!name || !day || !time) return res.status(400).json({ error: 'name/day/time required' })
  const id = dbData.courses.length ? Math.max(...dbData.courses.map((c) => c.id)) + 1 : 1
  const course = { id, name, day, time }
  dbData.courses.push(course)
  saveData()
  res.json({ ok: true, course })
})

app.delete('/api/admin/course/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id)
  const before = dbData.courses.length
  dbData.courses = dbData.courses.filter((c) => c.id !== id)
  dbData.registered = dbData.registered.filter((r) => r !== id)
  saveData()
  res.json({ ok: true, removed: before - dbData.courses.length })
})

app.post('/api/admin/attendance', requireAdmin, (req, res) => {
  const { c, t, a } = req.body || {}
  if (!c) return res.status(400).json({ error: 'course required' })
  const idx = dbData.attendance.findIndex((x) => x.c === c)
  if (idx >= 0) dbData.attendance[idx] = { c, t: Number(t) || 0, a: Number(a) || 0 }
  else dbData.attendance.push({ c, t: Number(t) || 0, a: Number(a) || 0 })
  saveData()
  res.json({ ok: true })
})

app.post('/api/admin/marks', requireAdmin, (req, res) => {
  const { c, m1, m2, as } = req.body || {}
  if (!c) return res.status(400).json({ error: 'course required' })
  const idx = dbData.marks.findIndex((x) => x.c === c)
  if (idx >= 0) dbData.marks[idx] = { c, m1: Number(m1) || 0, m2: Number(m2) || 0, as: Number(as) || 0 }
  else dbData.marks.push({ c, m1: Number(m1) || 0, m2: Number(m2) || 0, as: Number(as) || 0 })
  saveData()
  res.json({ ok: true })
})

app.post('/api/admin/registered/clear', requireAdmin, (req, res) => {
  dbData.registered = []
  saveData()
  res.json({ ok: true })
})

// If a Vite build exists, serve it as static files (single binary for API + frontend)
const distPath = path.join(__dirname, '..', 'dist')
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath))
  app.get('*', (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'))
  })
}

app.listen(PORT, () => console.log(`API listening on http://localhost:${PORT}`))
