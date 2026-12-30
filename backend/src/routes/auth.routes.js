const router = require('express').Router()
const c = require('../controllers/auth.controller')
const authenticate = require('../middleware/auth.middleware')
const { requireAdmin } = require('../middleware/role.middleware')
const { limitLogin } = require('../middleware/validation.middleware')

router.post('/login', limitLogin, c.login)
router.use(authenticate)
router.get('/me', c.me)
router.get('/people', c.people)
router.put('/profile', c.updateProfile)
router.put('/password', c.changePassword)
router.post('/users', requireAdmin, c.createUser)
module.exports = router
