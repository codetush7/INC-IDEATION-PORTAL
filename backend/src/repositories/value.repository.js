const base = require('./base')
const { toValue } = require('../models/value.model')

const SELECT = `SELECT b.id, m.idea_id, m.period, m.planned_savings, m.planned_hours, b.actual_savings, b.actual_hours,
  b.revenue, b.customers, b.customer_impact, b.evidence, b.recorded_by, b.verified_by
  FROM benefit_records b JOIN value_metrics m ON m.id = b.metric_id`

const all = async () => (await base.db.query(`${SELECT} ORDER BY m.period`, [])).map(toValue)
const forIdea = async ideaId => (await base.db.query(`${SELECT} WHERE m.idea_id = ? ORDER BY m.period`, [ideaId])).map(toValue)
const byId = async id => (await base.db.query(`${SELECT} WHERE b.id = ?`, [id])).map(toValue)[0]
async function create(metric, benefit) {
  const metric_id = base.id()
  await base.insert('value_metrics', { id: metric_id, ...metric })
  await base.insert('benefit_records', { id: base.id(), metric_id, ...benefit, created_at: base.now() })
}
const verify = (id, verified_by) => base.update('benefit_records', { verified_by }, { id })
const rewards = () => base.find('rewards')
async function reward(user_id, points, reason, once = false) {
  reason = reason.slice(0, 200)
  if (!user_id || (once && await base.one('rewards', { user_id, reason }))) return
  await base.insert('rewards', { id: base.id(), user_id, points, reason, created_at: base.now() })
}
const kudos = () => base.find('kudos', {}, 'created_at DESC')
const addKudos = row => base.insert('kudos', { id: base.id(), ...row, created_at: base.now() })

module.exports = { all, forIdea, byId, create, verify, rewards, reward, kudos, addKudos }
