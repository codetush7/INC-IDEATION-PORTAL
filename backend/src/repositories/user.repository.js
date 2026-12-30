const base = require('./base')
const { toUser } = require('../models/user.model')

async function all() {
  const [users, roles] = [await base.find('users', {}, 'name'), await base.find('roles')]
  return users.map(u => toUser(u, roles.filter(r => r.user_id === u.id).map(r => r.role_name)))
}
async function byId(id) {
  const row = await base.one('users', { id })
  return row && toUser(row, (await base.find('roles', { user_id: id })).map(r => r.role_name))
}
const credentials = email => base.one('users', { email })
async function create({ roles = [], ...row }) {
  await base.insert('users', row)
  for (const role_name of roles) await base.insert('roles', { user_id: row.id, role_name })
}
const update = (id, changes) => base.update('users', changes, { id })
const names = async () => new Map((await all()).map(u => [u.id, u]))

module.exports = { all, byId, credentials, create, update, names }
