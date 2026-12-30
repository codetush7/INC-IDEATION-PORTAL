const challenges = require('../services/challenge.service')
const { handle } = require('../utils/response')

module.exports = {
  list: handle(req => challenges.list(req.user)),
  create: handle(req => challenges.create(req.user, req.body), 'Challenge created', 201),
  join: handle(req => challenges.join(req.user, req.params.id), 'You joined'),
  collaboration: handle(req => challenges.collaboration(req.user)),
  requestHelp: handle(req => challenges.requestHelp(req.user, req.body), 'Request posted', 201),
  offer: handle(req => challenges.offer(req.user, req.params.requestId, req.body.message), 'Offer sent', 201),
  answer: handle(req => challenges.answer(req.user, req.params.requestId, req.params.userId, !!req.body.accept), 'Answer saved'),
  experts: handle(req => challenges.experts(req.query.q))
}
