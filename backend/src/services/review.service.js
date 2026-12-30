// Member 2: queue, assignment, scorecards, decisions, delivery
const base = require('../repositories/base')
const ideas = require('../repositories/idea.repository')
const users = require('../repositories/user.repository')
const reviews = require('../repositories/review.repository')
const challenges = require('../repositories/challenge.repository')
const experiments = require('../repositories/experiment.repository')
const values = require('../repositories/value.repository')
const { visible, summarise } = require('./idea.service')
const { moveTo, log } = require('./workflow.service')
const { notify } = require('./notification.service')
const { isAdmin, isReviewer } = require('../middleware/role.middleware')
const { text, number, date } = require('../validators/common')
const validateRatings = require('../validators/review.validator')
const { weightedScore } = require('../models/review.model')
const { STATUS } = require('../models/idea.model')
const { fail } = require('../utils/response')

const TABS = {
  new: ['SUBMITTED', 'COMMUNITY_FEEDBACK'], review: ['EXPERT_REVIEW'], changes: ['CHANGES_REQUESTED'],
  decided: ['APPROVED', 'POC', 'IMPLEMENTATION', 'VALUE_REALISED', 'REJECTED', 'PARKED']
}
const needDelivery = (user, idea) => { if (idea.leadId !== user.id && !isAdmin(user)) fail(403, 'Only the idea lead or an admin can do this') }

async function queue(user, tab) {
  const rows = (await ideas.all()).filter(i => i.status !== 'DRAFT').sort((a, b) => String(a.submittedAt).localeCompare(String(b.submittedAt)))
  const cards = await summarise(user, rows.filter(i => (TABS[tab] || TABS.new).includes(i.status)))
  const assigned = await reviews.assignments()
  const people = await users.names()
  return {
    counts: Object.fromEntries(Object.entries(TABS).map(([k, s]) => [k, rows.filter(i => s.includes(i.status)).length])),
    items: cards.map(c => {
      const a = assigned.filter(x => x.idea_id === c.id)
      return { ...c, reviewers: a.map(x => people.get(x.reviewer_id)?.name), assignedToMe: a.some(x => x.reviewer_id === user.id),
        ageDays: Math.max(0, Math.floor((Date.now() - new Date(c.submittedAt)) / 864e5)) }
    })
  }
}

const board = async user => ({ items: await summarise(user, (await ideas.all()).filter(i => ['APPROVED', 'POC', 'IMPLEMENTATION', 'VALUE_REALISED'].includes(i.status))) })

const assign = (user, id, body) => base.tx(async () => {
  const idea = await visible(user, id)
  if (!['SUBMITTED', 'COMMUNITY_FEEDBACK', 'EXPERT_REVIEW'].includes(idea.status)) fail(400, 'Reviewers cannot be assigned at this stage')
  const reviewer = await users.byId(body.reviewer)
  if (!reviewer || !isReviewer(reviewer)) fail(400, 'Choose someone with the Reviewer role')
  if (reviewer.id === idea.authorId) fail(400, 'Authors cannot review their own idea')
  await reviews.assign(id, reviewer.id, date(body.dueDate, 'Due date'))
  await notify([reviewer.id], `You were asked to review "${idea.title}"`, `/ideas/${id}`)
  await log(user, idea, 'Reviewer assigned', reviewer.name)
  if (idea.status !== 'EXPERT_REVIEW') await moveTo(user, idea, 'EXPERT_REVIEW')
})

const score = (user, id, body) => base.tx(async () => {
  const idea = await visible(user, id)
  if (idea.status !== 'EXPERT_REVIEW') fail(400, 'This idea is not in expert review')
  if (idea.authorId === user.id) fail(403, 'You cannot score your own idea')
  if (!(await reviews.assignments({ idea_id: id, reviewer_id: user.id })).length) fail(403, 'You are not assigned to this idea')
  const ratings = validateRatings(body.scores)
  const total = weightedScore(ratings)
  await reviews.saveScores(id, user.id, ratings, total, text(body.note, 'Note', 2000))
  await log(user, idea, 'Evaluation submitted')
  return { score: total }
})

const decide = (user, id, d) => base.tx(async () => {
  const idea = await visible(user, id)
  if (d.decision === 'reopen') {
    if (!isAdmin(user)) fail(403, 'Admin role required')
    if (idea.status !== 'PARKED') fail(400, 'Only parked ideas can be reopened')
    return moveTo(user, idea, 'COMMUNITY_FEEDBACK', text(d.note, 'Note', 2000), { decided_at: null })
  }
  if (idea.status !== 'EXPERT_REVIEW') fail(400, 'Only ideas in expert review can be decided. Assign a reviewer first.')
  if (idea.authorId === user.id) fail(403, 'You cannot decide on your own idea')
  const note = text(d.note, 'Comment', 2000, d.decision !== 'approve')
  const decided_at = base.now()
  if (d.decision === 'approve') {
    if (!(await reviews.assignments({ idea_id: id })).some(a => a.score != null)) fail(400, 'At least one evaluation is needed before approval')
    const exists = async (uid, what) => { if (!uid || !await users.byId(uid)) fail(400, `Choose a valid ${what}`) }
    await exists(d.sponsor, 'sponsor')
    await exists(d.lead, 'lead')
    const start_date = date(d.startDate, 'Start date'), target_date = date(d.targetDate, 'Target date')
    if (start_date && target_date && target_date < start_date) fail(400, 'Target date is before the start date')
    await challenges.clearTeam(id)
    for (const member of new Set(d.team || [])) {
      await exists(member, 'team member')
      await challenges.addCollaborator({ idea_id: id, user_id: member, status: 'Accepted' })
    }
    await moveTo(user, idea, 'APPROVED', note, { decided_at, sponsor_id: d.sponsor, lead_id: d.lead, start_date, target_date })
    await values.reward(idea.authorId, 50, `Approved: ${idea.number}`, true)
  } else {
    const next = { reject: 'REJECTED', changes: 'CHANGES_REQUESTED', park: 'PARKED' }[d.decision] || fail(400, 'Unknown decision')
    await moveTo(user, idea, next, note, next === 'CHANGES_REQUESTED' ? {} : { decided_at })
  }
})

const advance = (user, id, body) => base.tx(async () => {
  const idea = await visible(user, id)
  needDelivery(user, idea)
  const { to } = body, from = idea.status, note = text(body.note, 'Note', 2000)
  if (to === 'POC' && from === 'APPROVED') await moveTo(user, idea, to, note)
  else if (to === 'IMPLEMENTATION' && from === 'POC') {
    if (!(await experiments.all({ idea_id: id, outcome: 'Scale' })).length) fail(400, 'Record a PoC result of "Scale" in the Innovation Lab first')
    await moveTo(user, idea, to, note, { progress: 0 })
  } else if (to === 'IMPLEMENTATION' && from === 'APPROVED' && idea.ideaType === 'Quick win') {
    await moveTo(user, idea, to, note || 'Quick win: PoC skipped', { progress: 0 })
  } else if (to === 'VALUE_REALISED' && from === 'IMPLEMENTATION') {
    if (idea.progress < 100) fail(400, 'Set implementation progress to 100% first')
    if (!(await values.forIdea(id)).some(v => v.verifiedById)) fail(400, 'At least one verified value record is needed')
    await moveTo(user, idea, to, note)
    await values.reward(idea.authorId, 150, `Value delivered: ${idea.number}`, true)
    if (idea.leadId !== idea.authorId) await values.reward(idea.leadId, 100, `Led to value: ${idea.number}`, true)
  } else if (to === 'PARKED' && ['APPROVED', 'POC', 'IMPLEMENTATION'].includes(from)) {
    if (!note) fail(400, 'Say why the work is being parked')
    await moveTo(user, idea, to, note)
  } else fail(400, `Cannot move from ${STATUS[from]} to ${STATUS[to] || 'that stage'}`)
})

const progress = (user, id, body) => base.tx(async () => {
  const idea = await visible(user, id)
  needDelivery(user, idea)
  if (idea.status !== 'IMPLEMENTATION') fail(400, 'Progress applies to ideas in implementation')
  const percent = Math.round(number(body.progress, 'Progress', 100))
  const health = ['On track', 'At risk', 'Blocked'].includes(body.health) ? body.health : 'On track'
  await ideas.update(id, { progress: percent, health })
  await log(user, idea, `Progress ${percent}% (${health})`, text(body.note, 'Note', 2000))
})

module.exports = { queue, board, assign, score, decide, advance, progress }
