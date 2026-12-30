// The single place where an idea changes status: writes history and notifies people.
const ideas = require('../repositories/idea.repository')
const reviews = require('../repositories/review.repository')
const challenges = require('../repositories/challenge.repository')
const { notify } = require('./notification.service')
const { STATUS } = require('../models/idea.model')

const log = (user, idea, action, note = '', status = idea.status) => reviews.addHistory(idea.id, user.id, action, note, status)

async function moveTo(user, idea, status, note = '', changes = {}) {
  await ideas.update(idea.id, { status, ...changes })
  await log(user, idea, `Status changed to ${STATUS[status]}`, note, status)
  const followers = await ideas.links('idea_followers', { idea_id: idea.id })
  const team = await challenges.collaborators({ idea_id: idea.id, status: 'Accepted' })
  await notify([idea.authorId, changes.lead_id || idea.leadId, ...followers.map(f => f.user_id), ...team.map(t => t.user_id)],
    `"${idea.title}" is now: ${STATUS[status]}`, `/ideas/${idea.id}`, user.id)
  idea.status = status
}
module.exports = { moveTo, log }
