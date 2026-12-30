const { HttpError } = require('../utils/response')

const isAdmin = user => user.roles.includes('ADMIN')
const isReviewer = user => user.roles.includes('REVIEWER') || isAdmin(user)
const require_ = (check, name) => (req, res, next) => check(req.user) ? next() : next(new HttpError(403, `${name} role required`))

module.exports = { isAdmin, isReviewer, requireAdmin: require_(isAdmin, 'Admin'), requireReviewer: require_(isReviewer, 'Reviewer') }
