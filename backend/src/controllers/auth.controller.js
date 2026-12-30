const auth = require('../services/auth.service')
const users = require('../repositories/user.repository')
const { handle } = require('../utils/response')

module.exports = {
  login: handle(req => auth.login(req.body.email, req.body.password), 'Signed in'),
  me: handle(req => req.user),
  people: handle(async () => (await users.all()).map(({ id, name, roles }) => ({ id, name, roles }))),
  updateProfile: handle(req => auth.updateProfile(req.user, req.body), 'Profile saved'),
  changePassword: handle(req => auth.changePassword(req.user, req.body.current, req.body.next), 'Password changed'),
  createUser: handle(req => auth.createUser(req.body), 'Account created', 201)
}
