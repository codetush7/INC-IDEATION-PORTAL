// End-to-end check of the idea lifecycle and permission rules, on an in-memory database.
Object.assign(process.env, { NODE_ENV: 'test', DB_CLIENT: 'sqlite', SQLITE_FILE: ':memory:' })
const request = require('supertest')
const app = require('../src/app')
const db = require('../src/config/hana')
const setup = require('../scripts/db-setup')

const uid = n => `00000000-0000-4000-8000-00000000000${n}`
const ID = { asha: uid(1), ravi: uid(2), meera: uid(3), karan: uid(4) }
const token = {}

beforeAll(async () => {
  await setup(db, { demo: true })
  for (const name of Object.keys(ID)) {
    const res = await request(app).post('/api/auth/login').send({ email: `${name}@demo.local`, password: 'Demo@123' })
    token[name] = res.body.data.token
  }
})
afterAll(() => db.close())

async function call(user, method, path, body, expected) {
  const res = await request(app)[method](`/api/${path}`).set('Authorization', `Bearer ${token[user]}`).send(body)
  if (expected ? res.status !== expected : res.status >= 300) throw new Error(`${method} ${path} → ${res.status} ${res.body.message}`)
  return res.body.data
}

test('sign-in is required and passwords are checked', async () => {
  await request(app).get('/api/ideas').expect(401)
  await request(app).post('/api/auth/login').send({ email: 'asha@demo.local', password: 'wrong-pass' }).expect(401)
  const me = await call('asha', 'get', 'auth/me')
  expect(me.password_hash).toBeUndefined()
})

test('idea travels from draft to realised value', async () => {
  const draft = { title: 'Test idea', category: 'Automation', ideaType: 'Experiment / PoC' }
  const full = { ...draft, problem: 'P', solution: 'S', benefits: 'B' }
  const { id, status } = await call('asha', 'post', 'ideas', draft)
  expect(status).toBe('DRAFT')
  await call('karan', 'get', `ideas/${id}`, null, 404)                       // drafts are private
  await call('asha', 'put', `ideas/${id}`, { ...draft, submit: true }, 400)  // problem missing
  expect((await call('asha', 'put', `ideas/${id}`, { ...full, submit: true })).status).toBe('SUBMITTED')
  await call('asha', 'post', `ideas/${id}/vote`, {}, 403)                    // no self-votes
  await call('karan', 'post', `ideas/${id}/vote`, {})
  await call('karan', 'post', `ideas/${id}/comments`, { text: 'Nice' })
  const seen = await call('asha', 'get', `ideas/${id}`)
  expect([seen.status, seen.votes, seen.comments.length]).toEqual(['COMMUNITY_FEEDBACK', 1, 1])

  await call('karan', 'get', 'reviews/queue', null, 403)
  await call('karan', 'post', `reviews/${id}/reviewers`, { reviewer: ID.ravi }, 403)
  await call('meera', 'post', `reviews/${id}/reviewers`, { reviewer: ID.karan }, 400)   // not a reviewer
  await call('meera', 'post', `reviews/${id}/reviewers`, { reviewer: ID.ravi })
  const approval = { decision: 'approve', sponsor: ID.meera, lead: ID.karan, team: [ID.asha] }
  await call('meera', 'post', `reviews/${id}/decision`, approval, 400)                  // needs an evaluation
  await call('ravi', 'post', `reviews/${id}/decision`, { decision: 'changes' }, 400)    // needs a comment
  await call('ravi', 'post', `reviews/${id}/decision`, { decision: 'changes', note: 'Add detail' })
  await call('asha', 'put', `ideas/${id}`, { ...full, problem: 'P2', submit: true })
  const scores = { businessValue: 4, customerImpact: 4, alignment: 4, feasibility: 4, effort: 4, scalability: 4 }
  expect((await call('ravi', 'post', `reviews/${id}/scores`, { scores })).score).toBe(80)
  await call('meera', 'post', `reviews/${id}/decision`, approval)

  await call('asha', 'post', `reviews/${id}/advance`, { to: 'POC' }, 403)               // not the lead
  await call('karan', 'post', `reviews/${id}/advance`, { to: 'IMPLEMENTATION' }, 400)   // PoC cannot be skipped
  await call('karan', 'post', `reviews/${id}/advance`, { to: 'POC' })
  await call('karan', 'post', `reviews/${id}/advance`, { to: 'IMPLEMENTATION' }, 400)   // no PoC result yet
  await call('karan', 'post', 'experiments', { ideaId: id, hypothesis: 'H', successCriteria: 'C', result: 'Scale', progress: 100 })
  await call('karan', 'post', `reviews/${id}/advance`, { to: 'IMPLEMENTATION' })
  await call('karan', 'put', `reviews/${id}/progress`, { progress: 100, health: 'On track' })
  await call('karan', 'post', `reviews/${id}/advance`, { to: 'VALUE_REALISED' }, 400)   // no verified value
  await call('karan', 'post', 'analytics/benefits', { ideaId: id, period: 'FY26-Q3', plannedSavings: 100, actualSavings: 90, evidence: 'Ticket report' })
  const [record] = (await call('meera', 'get', `ideas/${id}`)).values
  await call('karan', 'post', `analytics/benefits/${record.id}/verify`, {}, 403)
  await call('meera', 'post', `analytics/benefits/${record.id}/verify`, {})
  await call('karan', 'post', `reviews/${id}/advance`, { to: 'VALUE_REALISED' })

  const done = await call('asha', 'get', `ideas/${id}`)
  expect(done.status).toBe('VALUE_REALISED')
  expect(done.sponsor.name).toBe('Meera (demo)')
  expect(done.activities.length).toBeGreaterThanOrEqual(8)
  expect((await call('asha', 'get', 'reviews/notifications')).unread).toBeGreaterThan(0)
})

test('discovery, collaboration, attachments and analytics work', async () => {
  expect((await call('asha', 'get', 'ideas?q=monitoring')).total).toBeGreaterThanOrEqual(1)
  expect((await call('asha', 'get', 'ideas/similar?text=monitoring%20templates%20alerts')).items.length).toBeGreaterThan(0)
  await call('asha', 'get', 'ideas/home')
  const mine = '22222222-0000-4000-8000-000000000006'
  await request(app).post(`/api/ideas/${mine}/attachments`).set('Authorization', `Bearer ${token.asha}`).attach('file', Buffer.from('hello'), 'a.txt').expect(201)
  const [file] = (await call('asha', 'get', `ideas/${mine}`)).attachments
  const res = await request(app).get(`/api/ideas/attachments/${file.id}`).set('Authorization', `Bearer ${token.karan}`).expect(200)
  expect(Buffer.from(res.body).toString()).toBe('hello')

  expect((await call('asha', 'get', 'challenges')).items).toHaveLength(2)
  await call('asha', 'post', 'challenges/11111111-0000-4000-8000-000000000001/join', {})
  await call('asha', 'post', 'challenges', { title: 'x', description: 'y' }, 403)
  const req = '88888888-0000-4000-8000-000000000001'
  await call('asha', 'post', `challenges/collaboration/${req}/offers`, { message: 'I can help' })
  await call('karan', 'put', `challenges/collaboration/${req}/offers/${ID.asha}`, { accept: true })
  await call('asha', 'post', 'experiments/assets/77777777-0000-4000-8000-000000000001/reuse', {})
  await call('asha', 'post', 'experiments/assets', { name: 'x', type: 'Code', description: 'x', url: 'javascript:alert(1)' }, 400)
  await call('asha', 'post', 'analytics/kudos', { to: ID.ravi, message: 'Thanks' })
  expect((await call('asha', 'get', 'analytics/dashboard')).totals.actualSavings).toBeGreaterThanOrEqual(520000)
  expect((await call('asha', 'get', 'analytics/leaderboard')).items.length).toBeGreaterThan(0)
})

test('dashboard figures are calculated from stored records', async () => {
  const home = await call('asha', 'get', 'ideas/home')
  const listed = await call('asha', 'get', 'ideas')
  const value = await call('asha', 'get', 'analytics/dashboard')
  expect(home.kpis.submitted).toBe(listed.total)
  expect(home.kpis.savings).toBe(value.totals.actualSavings)
  expect(home.kpis.hours).toBe(value.totals.actualHours)
  const staged = [...home.pipeline, ...home.offPipeline].reduce((sum, p) => sum + p.count, 0)
  expect(staged).toBe(home.total)

  const before = home.kpis.submitted
  await call('asha', 'post', 'ideas', { title: 'Counted once submitted', category: 'Automation', problem: 'P', solution: 'S', benefits: 'B', submit: true })
  expect((await call('asha', 'get', 'ideas/home')).kpis.submitted).toBe(before + 1)
})

test('only admins create accounts', async () => {
  const account = { email: 'new@demo.local', name: 'New Person', password: 'Welcome@123' }
  await call('asha', 'post', 'auth/users', account, 403)
  await call('meera', 'post', 'auth/users', account)
  await call('meera', 'post', 'auth/users', account, 409)
})
