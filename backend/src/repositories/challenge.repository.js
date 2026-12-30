const base = require('./base')
const { toChallenge } = require('../models/challenge.model')

const all = async () => (await base.find('challenges', {}, 'closes_on')).map(toChallenge)
const byId = id => base.one('challenges', { id })
const create = row => base.insert('challenges', { id: base.id(), ...row })
const participants = () => base.find('challenge_participants')
async function join(challenge_id, user_id) {
  if (!await base.one('challenge_participants', { challenge_id, user_id })) await base.insert('challenge_participants', { challenge_id, user_id })
}
const submissions = () => base.find('challenge_submissions')
async function link(idea_id, challenge_id) {
  await base.remove('challenge_submissions', { idea_id })
  if (challenge_id) await base.insert('challenge_submissions', { idea_id, challenge_id })
}

const requests = () => base.find('collaboration_requests', {}, 'created_at DESC')
const request = id => base.one('collaboration_requests', { id })
const addRequest = row => base.insert('collaboration_requests', { id: base.id(), ...row, created_at: base.now() })
const collaborators = criteria => base.find('collaborators', criteria)
const addCollaborator = row => base.insert('collaborators', row)
const setCollaborator = (idea_id, user_id, status) => base.update('collaborators', { status }, { idea_id, user_id })
const clearTeam = idea_id => base.remove('collaborators', { idea_id })

module.exports = { all, byId, create, participants, join, submissions, link, requests, request, addRequest, collaborators, addCollaborator, setCollaborator, clearTeam }
