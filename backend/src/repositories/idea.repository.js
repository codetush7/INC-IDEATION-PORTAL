const base = require('./base')
const { toIdea } = require('../models/idea.model')

const all = async () => (await base.find('ideas', {}, 'created_at DESC')).map(toIdea)
const byId = async id => toIdea(await base.one('ideas', { id }))
const create = row => base.insert('ideas', row)
const update = (id, changes) => base.update('ideas', changes, { id })

// votes and followers share the same shape
const links = (table, criteria) => base.find(table, criteria)
async function toggle(table, idea_id, user_id) {
  const key = { idea_id, user_id }
  if (await base.one(table, key)) { await base.remove(table, key); return false }
  await base.insert(table, key)
  return true
}
const follow = (idea_id, user_id) => base.insert('idea_followers', { idea_id, user_id })

const comments = idea_id => base.find('idea_comments', idea_id ? { idea_id } : {}, 'created_at')
const addComment = (idea_id, user_id, body) => base.insert('idea_comments', { id: base.id(), idea_id, user_id, body, created_at: base.now() })

const attachments = idea_id => base.db.query('SELECT id, file_name, file_size FROM idea_attachments WHERE idea_id = ?', [idea_id])
const attachment = id => base.one('idea_attachments', { id })
const addAttachment = row => base.insert('idea_attachments', { id: base.id(), ...row, created_at: base.now() })
const categories = async () => (await base.find('idea_categories', {}, 'sort_order')).map(r => r.name)

async function removeDraft(id) {
  for (const t of ['idea_attachments', 'idea_followers', 'challenge_submissions']) await base.remove(t, { idea_id: id })
  await base.remove('ideas', { id })
}

module.exports = { all, byId, create, update, links, toggle, follow, comments, addComment, attachments, attachment, addAttachment, categories, removeDraft }
