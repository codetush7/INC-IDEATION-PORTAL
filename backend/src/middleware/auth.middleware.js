const jwt = require('jsonwebtoken')
const config = require('../config/environment')
const users = require('../repositories/user.repository')
const { fail } = require('../utils/response')

/** Verifies the bearer token and loads the user, so role changes apply immediately. */
module.exports = async function authenticate(req, res, next) {
  try {
    const token = (req.headers.authorization || '').replace(/^Bearer /, '')
    let payload
    try { payload = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] }) }
    catch { fail(401, 'Please sign in') }
    req.user = await users.byId(payload.sub) || fail(401, 'Please sign in')
    next()
  } catch (e) { next(e) }
}
