// Member 4: value tracking, KPIs, leaderboard, recognition
const base = require('../repositories/base')
const repo = require('../repositories/value.repository')
const ideas = require('../repositories/idea.repository')
const users = require('../repositories/user.repository')
const reviews = require('../repositories/review.repository')
const experiments = require('../repositories/experiment.repository')
const { visible } = require('./idea.service')
const { log } = require('./workflow.service')
const { notify } = require('./notification.service')
const { isAdmin } = require('../middleware/role.middleware')
const { STATUS } = require('../models/idea.model')
const { text, number } = require('../validators/common')
const { fail } = require('../utils/response')

const sum = (rows, k) => rows.reduce((a, r) => a + Number(r[k] || 0), 0)
const FIELDS = ['plannedSavings', 'actualSavings', 'plannedHours', 'actualHours', 'revenue', 'customers']
const totals = rows => Object.fromEntries(FIELDS.map(k => [k, sum(rows, k)]))
const median = a => { if (!a.length) return null; const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return Math.round(s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2) }

async function dashboard(user, businessUnit) {
  const all = (await ideas.all()).filter(i => i.status !== 'DRAFT')
  const scope = businessUnit ? all.filter(i => i.businessUnit === businessUnit) : all
  const byId = new Map(scope.map(i => [i.id, i]))
  const records = (await repo.all()).filter(r => byId.has(r.ideaId))
  const verified = records.filter(r => r.verifiedById)   // headline figures count verified records only
  const people = await users.names()
  const finished = (await experiments.all({})).filter(x => byId.has(x.ideaId) && x.result !== 'Pending')
  const realised = (await reviews.history()).filter(h => h.status === 'VALUE_REALISED' && byId.get(h.idea_id)?.submittedAt)
  const group = key => Object.entries(scope.reduce((m, i) => ({ ...m, [i[key] || 'Other']: (m[i[key] || 'Other'] || 0) + 1 }), {})).map(([name, count]) => ({ name, count }))
  return {
    totals: totals(verified),
    ideas: scope.length,
    participants: new Set(scope.map(i => i.authorId)).size,
    successRate: finished.length ? Math.round(100 * finished.filter(x => x.result === 'Scale').length / finished.length) : null,
    cycleDays: median(realised.map(h => (new Date(h.created_at) - new Date(byId.get(h.idea_id).submittedAt)) / 864e5)),
    quarters: [...new Set(records.map(r => r.period))].sort().map(period => ({ period, ...totals(verified.filter(r => r.period === period)),
      plannedSavings: sum(records.filter(r => r.period === period), 'plannedSavings') })),
    byCategory: group('category'),
    byStatus: Object.entries(STATUS).map(([k, name]) => ({ name, count: scope.filter(i => i.status === k).length })).filter(x => x.count),
    businessUnits: [...new Set(all.map(i => i.businessUnit).filter(Boolean))].sort(),
    register: records.map(r => ({ ...r, title: byId.get(r.ideaId).title, owner: people.get(byId.get(r.ideaId).leadId || byId.get(r.ideaId).authorId)?.name, verified: !!r.verifiedById }))
  }
}

const logBenefit = (user, d) => base.tx(async () => {
  const idea = await visible(user, d.ideaId)
  if (![idea.authorId, idea.leadId].includes(user.id) && !isAdmin(user)) fail(403, 'Only the author, lead or an admin can log value')
  if (!['IMPLEMENTATION', 'VALUE_REALISED'].includes(idea.status)) fail(400, 'Value can be logged once implementation has started')
  if (!/^FY\d{2}-Q[1-4]$/.test(d.period || '')) fail(400, 'Period must look like FY26-Q3')
  const n = k => number(d[k], k, k === 'customers' ? 1e6 : 1e12)
  const evidence = text(d.evidence, 'Evidence', 1000, true)
  await repo.create(
    { idea_id: idea.id, period: d.period, planned_savings: n('plannedSavings'), planned_hours: n('plannedHours') },
    { actual_savings: n('actualSavings'), actual_hours: n('actualHours'), revenue: n('revenue'), customers: Math.round(n('customers')),
      customer_impact: text(d.customerImpact, 'Customer impact', 500), evidence, recorded_by: user.id })
  await log(user, idea, `Value logged for ${d.period}`, evidence)
})

const verify = (user, id) => base.tx(async () => {
  const r = await repo.byId(id) || fail(404, 'Record not found')
  if (r.verifiedById) fail(400, 'Already verified')
  if (r.recordedById === user.id) fail(403, 'Someone else must verify a record you logged')
  await repo.verify(id, user.id)
  const idea = await visible(user, r.ideaId)
  await log(user, idea, `Value for ${r.period} verified`)
  await notify([r.recordedById, idea.authorId], `Value for "${idea.title}" (${r.period}) was verified`, `/ideas/${idea.id}`, user.id)
})

async function leaderboard() {
  const people = await users.all(), events = await repo.rewards(), kudos = await repo.kudos()
  const submitted = (await ideas.all()).filter(i => i.status !== 'DRAFT')
  const name = new Map(people.map(u => [u.id, u.name]))
  const items = people.map(u => {
    const mine = submitted.filter(i => i.authorId === u.id)
    const badges = []
    if (mine.length) badges.push('First idea')
    if (mine.length >= 3) badges.push('Serial innovator')
    if (mine.some(i => i.status === 'VALUE_REALISED')) badges.push('Value creator')
    if (kudos.some(k => k.to_user === u.id)) badges.push('Appreciated')
    return { id: u.id, name: u.name, department: u.department, ideas: mine.length, badges, points: sum(events.filter(e => e.user_id === u.id), 'points') }
  }).filter(u => u.points).sort((a, b) => b.points - a.points)
  return { items, kudos: kudos.slice(0, 10).map(k => ({ id: k.id, message: k.message, from: name.get(k.from_user), to: name.get(k.to_user) })) }
}

const sendKudos = (user, d) => base.tx(async () => {
  if (d.to === user.id || !await users.byId(d.to)) fail(400, 'Choose a colleague')
  await repo.addKudos({ from_user: user.id, to_user: d.to, message: text(d.message, 'Message', 300, true) })
  await notify([d.to], 'You received kudos', '/leaderboard')
})

module.exports = { dashboard, logBenefit, verify, leaderboard, sendKudos }
