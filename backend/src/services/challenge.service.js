// Member 3: challenges and collaboration
const base = require('../repositories/base')
const repo = require('../repositories/challenge.repository')
const ideas = require('../repositories/idea.repository')
const users = require('../repositories/user.repository')
const values = require('../repositories/value.repository')
const { visible } = require('./idea.service')
const { notify } = require('./notification.service')
const { text, date } = require('../validators/common')
const { fail } = require('../utils/response')

async function list(user) {
  const people = await users.names()
  const parts = await repo.participants()
  const drafts = new Set((await ideas.all()).filter(i => i.status === 'DRAFT').map(i => i.id))
  const subs = (await repo.submissions()).filter(s => !drafts.has(s.idea_id))
  const today = new Date().toISOString().slice(0, 10)
  return { items: (await repo.all()).map(c => ({ ...c, sponsor: people.get(c.sponsorId)?.name,
    participants: parts.filter(p => p.challenge_id === c.id).length, ideas: subs.filter(s => s.challenge_id === c.id).length,
    joined: parts.some(p => p.challenge_id === c.id && p.user_id === user.id), open: !c.closesOn || c.closesOn >= today })) }
}

const create = (user, d) => base.tx(() => repo.create({ title: text(d.title, 'Title', 150, true), description: text(d.description, 'Description', 2000, true),
  theme: text(d.theme, 'Theme', 80), reward: text(d.reward, 'Reward', 200), closes_on: date(d.closesOn, 'Closing date'), sponsor_id: user.id }))

const join = (user, id) => base.tx(async () => {
  if (!await repo.byId(id)) fail(404, 'Challenge not found')
  await repo.join(id, user.id)
})

async function collaboration(user) {
  const people = await users.names()
  const all = await ideas.all()
  const titles = new Map(all.map(i => [i.id, i.title]))
  const offers = await repo.collaborators()
  return {
    myIdeas: all.filter(i => i.authorId === user.id && i.status !== 'DRAFT').map(i => ({ id: i.id, title: i.title })),
    items: (await repo.requests()).map(r => {
      const own = r.user_id === user.id, mine = offers.filter(o => o.request_id === r.id)
      return { id: r.id, ideaId: r.idea_id, ideaTitle: titles.get(r.idea_id), user: people.get(r.user_id)?.name, skills: r.skills, message: r.message, own,
        offered: mine.some(o => o.user_id === user.id), offerCount: mine.length,
        offers: own ? mine.map(o => ({ userId: o.user_id, name: people.get(o.user_id)?.name, skills: people.get(o.user_id)?.skills, status: o.status })) : [] }
    })
  }
}

const requestHelp = (user, d) => base.tx(async () => {
  const idea = await visible(user, d.idea)
  if (idea.status === 'DRAFT' || (idea.authorId !== user.id && idea.leadId !== user.id)) fail(403, 'Choose a submitted idea that you own or lead')
  await repo.addRequest({ idea_id: idea.id, user_id: user.id, skills: text(d.skills, 'Skills', 300, true), message: text(d.message, 'Message', 1000, true) })
})

const offer = (user, requestId, message) => base.tx(async () => {
  const r = await repo.request(requestId)
  if (!r) fail(404, 'Request not found')
  if (r.user_id === user.id) fail(400, 'This is your own request')
  if ((await repo.collaborators({ idea_id: r.idea_id, user_id: user.id })).length) fail(400, 'You have already offered to help or are on the team')
  await repo.addCollaborator({ request_id: r.id, idea_id: r.idea_id, user_id: user.id, message: text(message, 'Message', 1000), status: 'Pending' })
  await notify([r.user_id], 'Someone offered to co-create with you', '/collaborate')
})

const answer = (user, requestId, userId, accept) => base.tx(async () => {
  const r = await repo.request(requestId)
  if (!r || r.user_id !== user.id) fail(403, 'Only the requester can answer')
  const [o] = await repo.collaborators({ request_id: r.id, user_id: userId })
  if (!o || o.status !== 'Pending') fail(400, 'This offer was already answered')
  await repo.setCollaborator(r.idea_id, userId, accept ? 'Accepted' : 'Declined')
  if (accept) await values.reward(userId, 15, `Joined as co-creator (${r.idea_id})`, true)
  await notify([userId], `Your offer to help was ${accept ? 'accepted' : 'declined'}`, `/ideas/${r.idea_id}`)
})

async function experts(q) {
  const needle = String(q || '').toLowerCase()
  return { items: (await users.all()).filter(u => needle ? [u.name, u.skills, u.department].some(f => f.toLowerCase().includes(needle)) : u.isExpert)
    .map(({ id, name, email, title, department, skills }) => ({ id, name, email, title, department, skills })) }
}

module.exports = { list, create, join, collaboration, requestHelp, offer, answer, experts }
