const reviews = require('../services/review.service')
const notifications = require('../services/notification.service')
const { handle } = require('../utils/response')

module.exports = {
  queue: handle(req => reviews.queue(req.user, req.query.tab)),
  board: handle(req => reviews.board(req.user)),
  assign: handle(req => reviews.assign(req.user, req.params.id, req.body), 'Reviewer assigned'),
  score: handle(req => reviews.score(req.user, req.params.id, req.body), 'Evaluation saved'),
  decide: handle(req => reviews.decide(req.user, req.params.id, req.body), 'Decision recorded'),
  advance: handle(req => reviews.advance(req.user, req.params.id, req.body), 'Status updated'),
  progress: handle(req => reviews.progress(req.user, req.params.id, req.body), 'Progress updated'),
  notifications: handle(req => notifications.list(req.user)),
  markRead: handle(req => notifications.markRead(req.user))
}
