const experiments = require('../services/experiment.service')
const { handle } = require('../utils/response')

module.exports = {
  lab: handle(req => experiments.lab(req.user)),
  create: handle(req => experiments.save(req.user, null, req.body), 'Experiment saved', 201),
  update: handle(req => experiments.save(req.user, req.params.id, req.body), 'Experiment saved'),
  assets: handle(req => experiments.assets(req.user, req.query.q)),
  addAsset: handle(req => experiments.addAsset(req.user, req.body), 'Asset shared', 201),
  reuse: handle(req => experiments.reuse(req.user, req.params.id), 'Thanks, the owner was told')
}
