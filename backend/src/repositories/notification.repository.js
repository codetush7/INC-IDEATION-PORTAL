const base = require('./base')

async function add(userIds, message, link, except) {
  for (const user_id of new Set(userIds.filter(u => u && u !== except))) {
    await base.insert('notifications', { id: base.id(), user_id, message: message.slice(0, 500), link, is_read: 0, created_at: base.now() })
  }
}
const recent = async user_id => (await base.db.query('SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 30', [user_id]))
  .map(n => ({ id: n.id, message: n.message, link: n.link, isRead: !!n.is_read, createdAt: n.created_at }))
const unread = async user_id => Number((await base.db.query('SELECT COUNT(*) AS total FROM notifications WHERE user_id = ? AND is_read = 0', [user_id]))[0].total)
const markRead = user_id => base.update('notifications', { is_read: 1 }, { user_id })

module.exports = { add, recent, unread, markRead }
