const analytics = require('../services/analytics.service')
const { handle } = require('../utils/response')

module.exports = {
  dashboard: handle(req => analytics.dashboard(req.user, req.query.businessUnit)),
  logBenefit: handle(req => analytics.logBenefit(req.user, req.body), 'Value logged', 201),
  verify: handle(req => analytics.verify(req.user, req.params.id), 'Verified'),
  leaderboard: handle(() => analytics.leaderboard()),
  sendKudos: handle(req => analytics.sendKudos(req.user, req.body), 'Kudos sent', 201)
}
