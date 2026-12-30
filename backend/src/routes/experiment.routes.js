const router = require('express').Router()
const c = require('../controllers/experiment.controller')

router.route('/assets').get(c.assets).post(c.addAsset)
router.post('/assets/:id/reuse', c.reuse)
router.route('/').get(c.lab).post(c.create)
router.put('/:id', c.update)
module.exports = router
