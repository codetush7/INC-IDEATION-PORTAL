const router = require('express').Router()
const c = require('../controllers/analytics.controller')
const { requireAdmin } = require('../middleware/role.middleware')

router.get('/dashboard', c.dashboard)
router.get('/leaderboard', c.leaderboard)
router.post('/kudos', c.sendKudos)
router.post('/benefits', c.logBenefit)
router.post('/benefits/:id/verify', requireAdmin, c.verify)
module.exports = router
