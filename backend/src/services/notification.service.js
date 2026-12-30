const repo = require('../repositories/notification.repository')
module.exports = {
  notify: repo.add,
  list: async user => ({ items: await repo.recent(user.id), unread: await repo.unread(user.id) }),
  markRead: user => repo.markRead(user.id)
}
