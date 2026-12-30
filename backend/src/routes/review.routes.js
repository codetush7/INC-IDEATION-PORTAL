const router = require('express').Router()
const c = require('../controllers/review.controller')
const { requireReviewer } = require('../middleware/role.middleware')

router.get('/queue', requireReviewer, c.queue)
router.get('/board', c.board)
router.get('/notifications', c.notifications)
router.post('/notifications/read', c.markRead)
router.post('/:id/reviewers', requireReviewer, c.assign)
router.post('/:id/scores', requireReviewer, c.score)
router.post('/:id/decision', requireReviewer, c.decide)
router.post('/:id/advance', c.advance)     // lead or admin, checked in the service
router.put('/:id/progress', c.progress)
module.exports = router
