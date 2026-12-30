const router = require('express').Router()
const c = require('../controllers/challenge.controller')
const { requireAdmin } = require('../middleware/role.middleware')

router.route('/').get(c.list).post(requireAdmin, c.create)
router.get('/experts', c.experts)
router.route('/collaboration').get(c.collaboration).post(c.requestHelp)
router.post('/collaboration/:requestId/offers', c.offer)
router.put('/collaboration/:requestId/offers/:userId', c.answer)
router.post('/:id/join', c.join)
module.exports = router
