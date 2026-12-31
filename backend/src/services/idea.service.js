// Member 1: submission, discovery, voting, comments, attachments
const base = require('../repositories/base')
const ideas = require('../repositories/idea.repository')
const users = require('../repositories/user.repository')
const reviews = require('../repositories/review.repository')
const challenges = require('../repositories/challenge.repository')
const experiments = require('../repositories/experiment.repository')
const values = require('../repositories/value.repository')
const { moveTo } = require('./workflow.service')
const { notify } = require('./notification.service')
const validateIdea = require('../validators/idea.validator')
const { text } = require('../validators/common')
const { PIPELINE, EDITABLE, OPEN_FOR_FEEDBACK } = require('../models/idea.model')
const { CRITERIA } = require('../models/review.model')
const { isAdmin, isReviewer } = require('../middleware/role.middleware')
const { fail } = require('../utils/response')

/** Loads an idea the user is allowed to see. Drafts are private to their author. */
async function visible(user, id) {
  const idea = await ideas.byId(id)
  if (!idea || (idea.status === 'DRAFT' && idea.authorId !== user.id)) fail(404, 'Idea not found')
  return idea
}

async function summarise(user, list) {
  if (!list.length) return []
  const [people, votes, comments, assigned] = [await users.names(), await ideas.links('idea_votes'), await ideas.comments(), await reviews.assignments()]
  return list.map(i => {
    const scored = assigned.filter(r => r.idea_id === i.id && r.score != null)
    const mine = votes.filter(v => v.idea_id === i.id)
    return {
      id: i.id, number: i.number, title: i.title, problem: (i.problem || '').slice(0, 180), category: i.category, ideaType: i.ideaType,
      tags: i.tags, status: i.status, businessUnit: i.businessUnit, authorId: i.authorId, author: people.get(i.authorId)?.name,
      lead: people.get(i.leadId)?.name, submittedAt: i.submittedAt || i.createdAt, targetDate: i.targetDate, progress: i.progress,
      health: i.health, estimatedValue: i.estimatedValue, votes: mine.length, voted: mine.some(v => v.user_id === user.id),
      comments: comments.filter(c => c.idea_id === i.id).length,
      score: scored.length ? Math.round(scored.reduce((a, r) => a + r.score, 0) / scored.length) : null
    }
  })
}

async function home(user) {
  const all = await ideas.all()
  const submitted = all.filter(i => i.status !== 'DRAFT').sort((a, b) => String(b.submittedAt).localeCompare(String(a.submittedAt)))
  const cards = await summarise(user, submitted)
  const mine = all.filter(i => i.authorId === user.id)
  const inReview = new Set(submitted.filter(i => i.status === 'EXPERT_REVIEW').map(i => i.id))
  const count = (...statuses) => submitted.filter(i => statuses.includes(i.status)).length
  const verified = (await values.all()).filter(v => v.verifiedById)   // same rule as the Value tracker
  return {
    kpis: {
      submitted: submitted.length,
      inReview: count('SUBMITTED', 'COMMUNITY_FEEDBACK', 'EXPERT_REVIEW'),
      experiments: count('POC'),
      implementation: count('IMPLEMENTATION'),
      savings: verified.reduce((sum, v) => sum + v.actualSavings, 0),
      hours: verified.reduce((sum, v) => sum + v.actualHours, 0)
    },
    // Stages outside the main lifecycle, so that the dashboard counts add up to the total.
    offPipeline: ['CHANGES_REQUESTED', 'PARKED', 'REJECTED'].map(status => ({ status, count: count(status) })),
    total: submitted.length,
    pipeline: PIPELINE.map(status => ({ status, count: submitted.filter(i => i.status === status).length })),
    recent: cards.slice(0, 5),
    trending: [...cards].sort((a, b) => (b.votes * 2 + b.comments) - (a.votes * 2 + a.comments)).slice(0, 4),
    actions: {
      reviews: (await reviews.assignments({ reviewer_id: user.id })).filter(a => inReview.has(a.idea_id) && a.score == null).length,
      changes: mine.filter(i => i.status === 'CHANGES_REQUESTED').length,
      drafts: mine.filter(i => i.status === 'DRAFT').length
    }
  }
}

async function list(user, { q, category, status, scope, sort, page }) {
  let rows = await ideas.all()
  if (scope === 'mine') rows = rows.filter(i => i.authorId === user.id)
  else {
    rows = rows.filter(i => i.status !== 'DRAFT')
    if (scope === 'following') {
      const followed = new Set((await ideas.links('idea_followers', { user_id: user.id })).map(f => f.idea_id))
      rows = rows.filter(i => followed.has(i.id))
    }
  }
  if (category) rows = rows.filter(i => i.category === category)
  if (status) rows = rows.filter(i => i.status === status)
  if (q) {
    const people = await users.names(), needle = String(q).toLowerCase()
    rows = rows.filter(i => [i.number, i.title, i.problem, i.solution, i.tags, people.get(i.authorId)?.name].some(f => (f || '').toLowerCase().includes(needle)))
  }
  const cards = await summarise(user, rows)
  if (sort === 'votes') cards.sort((a, b) => b.votes - a.votes)
  if (sort === 'score') cards.sort((a, b) => (b.score ?? -1) - (a.score ?? -1))
  const size = 12, current = Math.max(1, parseInt(page, 10) || 1)
  return { total: cards.length, page: current, pages: Math.max(1, Math.ceil(cards.length / size)), items: cards.slice((current - 1) * size, current * size) }
}

async function detail(user, id) {
  const idea = await visible(user, id)
  const people = await users.names()
  const person = pid => pid ? { id: pid, name: people.get(pid)?.name || 'Unknown' } : null
  const [summary] = await summarise(user, [idea])
  const assigned = await reviews.assignments({ idea_id: id })
  const ratings = await reviews.ratings(id)
  const submission = (await challenges.submissions()).find(s => s.idea_id === id)
  const challenge = submission && await challenges.byId(submission.challenge_id)
  const followers = await ideas.links('idea_followers', { idea_id: id })
  const scored = assigned.filter(a => a.score != null)
  const own = idea.authorId === user.id, lead = idea.leadId === user.id, st = idea.status
  // Scorecards are for reviewers; the author sees them after the decision.
  const seeReviews = isReviewer(user) || (own && idea.decidedAt)
  return {
    ...idea, ...summary, problem: idea.problem,
    author: person(idea.authorId), sponsor: person(idea.sponsorId), lead: person(idea.leadId),
    challengeId: challenge?.id || '', challenge: challenge ? { id: challenge.id, title: challenge.title } : null,
    followers: followers.length, following: followers.some(f => f.user_id === user.id),
    comments: (await ideas.comments(id)).map(c => ({ id: c.id, text: c.body, createdAt: c.created_at, user: person(c.user_id) })),
    activities: (await reviews.history(id)).map(a => ({ id: a.id, action: a.action, note: a.note, status: a.status, createdAt: a.created_at, user: person(a.user_id) })),
    reviews: seeReviews ? scored.map(a => ({ reviewerId: a.reviewer_id, reviewer: person(a.reviewer_id), score: a.score, note: a.note,
      ratings: Object.fromEntries(ratings.filter(r => r.reviewer_id === a.reviewer_id && CRITERIA[r.criterion]).map(r => [r.criterion, r.rating])) })) : [],
    reviewers: assigned.map(a => ({ ...person(a.reviewer_id), dueDate: a.due_date })),
    team: (await challenges.collaborators({ idea_id: id, status: 'Accepted' })).map(t => person(t.user_id)),
    attachments: (await ideas.attachments(id)).map(f => ({ id: f.id, fileName: f.file_name, size: f.file_size })),
    experiments: await experiments.all({ idea_id: id }),
    values: (await values.forIdea(id)).map(v => ({ ...v, recordedBy: person(v.recordedById), verifiedBy: person(v.verifiedById) })),
    can: {
      edit: own && EDITABLE.includes(st),
      vote: !own && OPEN_FOR_FEEDBACK.includes(st),
      assign: isReviewer(user) && ['SUBMITTED', 'COMMUNITY_FEEDBACK', 'EXPERT_REVIEW'].includes(st),
      score: isReviewer(user) && !own && st === 'EXPERT_REVIEW' && assigned.some(a => a.reviewer_id === user.id),
      decide: isReviewer(user) && !own && st === 'EXPERT_REVIEW',
      reopen: isAdmin(user) && st === 'PARKED',
      deliver: (lead || isAdmin(user)) && ['APPROVED', 'POC', 'IMPLEMENTATION'].includes(st),
      logValue: (own || lead || isAdmin(user)) && ['IMPLEMENTATION', 'VALUE_REALISED'].includes(st),
      verifyValue: isAdmin(user)
    }
  }
}

const words = s => new Set(String(s || '').toLowerCase().match(/[a-z0-9]{4,}/g) || [])
async function similar(text_) {
  const mine = words(String(text_ || '').slice(0, 600))
  if (mine.size < 2) return { items: [] }
  const items = (await ideas.all()).filter(i => i.status !== 'DRAFT').map(i => {
    const other = words(`${i.title} ${i.problem} ${i.tags}`)
    const hit = [...mine].filter(w => other.has(w)).length
    return { id: i.id, title: i.title, status: i.status, hit, match: Math.round(100 * hit / mine.size) }
  }).filter(i => i.hit >= 2 && i.match >= 25).sort((a, b) => b.match - a.match).slice(0, 3)
  return { items }
}

/** Creates or edits an idea; `submit` sends it into the workflow. */
const save = (user, id, body) => base.tx(async () => {
  const submit = !!body.submit
  const existing = id ? await visible(user, id) : null
  if (existing && (existing.authorId !== user.id || !EDITABLE.includes(existing.status))) fail(403, 'This idea can no longer be edited')
  const data = validateIdea(body, submit)
  if (!(await ideas.categories()).includes(data.category)) fail(400, 'Choose a category from the list')
  let idea
  if (existing) {
    await ideas.update(existing.id, data)
    idea = { ...existing, title: data.title }
  } else {
    const newId = base.id()
    const number = `IDEA-${newId.slice(0, 6).toUpperCase()}`
    await ideas.create({ id: newId, idea_no: number, ...data, status: 'DRAFT', author_id: user.id, created_at: base.now() })
    await ideas.follow(newId, user.id)
    idea = { id: newId, number, title: data.title, status: 'DRAFT', authorId: user.id }
  }
  if (body.challengeId && !await challenges.byId(body.challengeId)) fail(400, 'Challenge not found')
  await challenges.link(idea.id, body.challengeId)
  if (submit) {
    if (idea.status === 'DRAFT') {
      await moveTo(user, idea, 'SUBMITTED', '', { submitted_at: base.now() })
      await values.reward(user.id, 10, `Submitted ${idea.number}`, true)
    } else {
      await moveTo(user, idea, 'EXPERT_REVIEW', 'Resubmitted after changes')
      await notify((await reviews.assignments({ idea_id: idea.id })).map(r => r.reviewer_id), `"${idea.title}" was resubmitted for your review`, `/ideas/${idea.id}`)
    }
  }
  return { id: idea.id, ideaId: idea.number, status: idea.status }
})

const removeDraft = (user, id) => base.tx(async () => {
  const idea = await visible(user, id)
  if (idea.authorId !== user.id || idea.status !== 'DRAFT') fail(403, 'Only your own drafts can be deleted')
  await ideas.removeDraft(id)
})

// The first reaction from a colleague moves a new idea into community feedback.
const feedbackStarted = async (user, idea) => {
  if (idea.status === 'SUBMITTED' && idea.authorId !== user.id) await moveTo(user, idea, 'COMMUNITY_FEEDBACK')
}

const vote = (user, id) => base.tx(async () => {
  const idea = await visible(user, id)
  if (idea.authorId === user.id) fail(403, 'You cannot vote for your own idea')
  if (!OPEN_FOR_FEEDBACK.includes(idea.status)) fail(400, 'Voting is closed for this idea')
  const voted = await ideas.toggle('idea_votes', id, user.id)
  if (voted) {
    // once per voter and idea, so removing and re-adding a vote earns nothing
    await values.reward(idea.authorId, 2, `Vote on ${idea.number} from ${user.id}`, true)
    await feedbackStarted(user, idea)
  }
  return { voted }
})

const follow = (user, id) => base.tx(async () => {
  await visible(user, id)
  return { following: await ideas.toggle('idea_followers', id, user.id) }
})

const comment = (user, id, body) => base.tx(async () => {
  const idea = await visible(user, id)
  if (idea.status === 'DRAFT') fail(400, 'Submit the idea before discussing it')
  await ideas.addComment(id, user.id, text(body, 'Comment', 2000, true))
  const followers = await ideas.links('idea_followers', { idea_id: id })
  await notify([idea.authorId, ...followers.map(f => f.user_id)], `New comment on "${idea.title}"`, `/ideas/${id}`, user.id)
  await feedbackStarted(user, idea)
})

const attach = (user, id, file) => base.tx(async () => {
  const idea = await visible(user, id)
  if (idea.authorId !== user.id) fail(403, 'Only the author can add files')
  if (!file?.size) fail(400, 'Choose a file that is not empty')
  await ideas.addAttachment({ idea_id: id, file_name: text(Buffer.from(file.originalname, 'latin1').toString('utf8'), 'File name', 200, true),
    mime_type: text(file.mimetype, 'Type', 100), file_size: file.size, content: file.buffer })
})

async function download(user, fileId) {
  const file = await ideas.attachment(fileId)
  if (!file) fail(404, 'File not found')
  await visible(user, file.idea_id)
  return { name: file.file_name, content: Buffer.from(file.content) }
}

module.exports = { visible, summarise, home, list, detail, similar, save, removeDraft, vote, follow, comment, attach, download, categories: ideas.categories }
