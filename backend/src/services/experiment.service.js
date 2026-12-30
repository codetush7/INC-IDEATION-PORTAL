// Member 3: PoC tracking and the reusable asset repository
const base = require('../repositories/base')
const repo = require('../repositories/experiment.repository')
const ideas = require('../repositories/idea.repository')
const users = require('../repositories/user.repository')
const values = require('../repositories/value.repository')
const { visible } = require('./idea.service')
const { log } = require('./workflow.service')
const { notify } = require('./notification.service')
const { isAdmin } = require('../middleware/role.middleware')
const { OUTCOMES } = require('../models/experiment.model')
const { text, number, url } = require('../validators/common')
const { fail } = require('../utils/response')

async function lab(user) {
  const all = new Map((await ideas.all()).map(i => [i.id, i]))
  const mine = i => i.leadId === user.id || isAdmin(user)
  return {
    items: (await repo.all()).map(x => ({ ...x, ideaTitle: all.get(x.ideaId).title, canEdit: all.get(x.ideaId).status === 'POC' && mine(all.get(x.ideaId)) })),
    eligible: [...all.values()].filter(i => i.status === 'POC' && mine(i)).map(i => ({ id: i.id, title: i.title }))
  }
}

const save = (user, id, d) => base.tx(async () => {
  const old = id ? await repo.byId(id) || fail(404, 'Experiment not found') : null
  const idea = await visible(user, old ? old.ideaId : d.ideaId)
  if (idea.leadId !== user.id && !isAdmin(user)) fail(403, 'Only the idea lead or an admin can record experiments')
  if (idea.status !== 'POC') fail(400, 'Experiments can be changed only while the idea is in PoC')
  const data = {
    hypothesis: text(d.hypothesis, 'Hypothesis', 1000, true), success_criteria: text(d.successCriteria, 'Success criteria', 1000, true),
    prototype_url: url(d.prototypeUrl), findings: text(d.findings, 'Findings', 2000),
    progress: Math.round(number(d.progress, 'Progress', 100)), outcome: OUTCOMES.includes(d.result) ? d.result : 'Pending'
  }
  if (old) await repo.update(id, data)
  else await repo.create({ idea_id: idea.id, ...data })
  await log(user, idea, `PoC update: ${data.progress}%, result ${data.outcome}`, data.findings)
})

async function assets(user, q) {
  const needle = String(q || '').toLowerCase()
  const people = await users.names(), reuses = await repo.reuses()
  return { items: (await repo.assets()).filter(a => !needle || [a.name, a.description, a.tags, a.type].some(f => (f || '').toLowerCase().includes(needle)))
    .map(a => ({ ...a, owner: people.get(a.ownerId)?.name, reuses: reuses.filter(r => r.asset_id === a.id).length, reused: reuses.some(r => r.asset_id === a.id && r.user_id === user.id) })) }
}

const addAsset = (user, d) => base.tx(() => repo.addAsset({ owner_id: user.id, name: text(d.name, 'Name', 150, true), asset_type: text(d.type, 'Type', 40, true),
  description: text(d.description, 'Description', 1000, true), url: url(d.url), tags: text(d.tags, 'Tags', 300) }))

const reuse = (user, id) => base.tx(async () => {
  const asset = (await repo.assets()).find(a => a.id === id) || fail(404, 'Asset not found')
  if (asset.ownerId === user.id) fail(400, 'You own this asset')
  if ((await repo.reuses({ asset_id: id, user_id: user.id })).length) return
  await repo.addReuse(id, user.id)
  await values.reward(asset.ownerId, 5, `Reuse of ${id} by ${user.id}`, true)
  await notify([asset.ownerId], `Your asset "${asset.name}" was reused`, '/marketplace')
})

module.exports = { lab, save, assets, addAsset, reuse }
