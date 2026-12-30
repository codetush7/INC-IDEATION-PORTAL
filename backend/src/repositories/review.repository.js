const base = require('./base')

const assignments = criteria => base.find('idea_reviews', criteria)
async function assign(idea_id, reviewer_id, due_date) {
  const key = { idea_id, reviewer_id }
  if (await base.one('idea_reviews', key)) return base.update('idea_reviews', { due_date }, key)
  return base.insert('idea_reviews', { ...key, due_date })
}
async function saveScores(idea_id, reviewer_id, ratings, score, note) {
  const key = { idea_id, reviewer_id }
  await base.update('idea_reviews', { score, note }, key)
  await base.remove('review_scores', key)
  for (const [criterion, rating] of Object.entries(ratings)) await base.insert('review_scores', { ...key, criterion, rating })
}
const ratings = idea_id => base.find('review_scores', { idea_id })
const history = idea_id => base.find('workflow_history', idea_id ? { idea_id } : {}, 'created_at DESC')
const addHistory = (idea_id, user_id, action, note, status) =>
  base.insert('workflow_history', { id: base.id(), idea_id, user_id, action, note: note.slice(0, 2000), status, created_at: base.now() })

module.exports = { assignments, assign, saveScores, ratings, history, addHistory }
