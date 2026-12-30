const ideas = require('../services/idea.service')
const { handle } = require('../utils/response')

module.exports = {
  home: handle(req => ideas.home(req.user)),
  list: handle(req => ideas.list(req.user, req.query)),
  detail: handle(req => ideas.detail(req.user, req.params.id)),
  similar: handle(req => ideas.similar(req.query.text)),
  categories: handle(() => ideas.categories()),
  create: handle(req => ideas.save(req.user, null, req.body), 'Idea saved successfully', 201),
  update: handle(req => ideas.save(req.user, req.params.id, req.body), 'Idea saved successfully'),
  remove: handle(req => ideas.removeDraft(req.user, req.params.id), 'Draft deleted'),
  vote: handle(req => ideas.vote(req.user, req.params.id)),
  follow: handle(req => ideas.follow(req.user, req.params.id)),
  comment: handle(req => ideas.comment(req.user, req.params.id, req.body.text), 'Comment added', 201),
  attach: handle(req => ideas.attach(req.user, req.params.id, req.file), 'File attached', 201),
  async download(req, res, next) {
    try {
      const file = await ideas.download(req.user, req.params.fileId)
      res.attachment(file.name).type('application/octet-stream').send(file.content)
    } catch (e) { next(e) }
  }
}
