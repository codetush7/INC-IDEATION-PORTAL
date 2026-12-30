const express = require('express')
const cors = require('cors')
const path = require('node:path')
const fs = require('node:fs')
const config = require('./config/environment')
const authenticate = require('./middleware/auth.middleware')
const errors = require('./middleware/error.middleware')
const { requireBody } = require('./middleware/validation.middleware')
const { HttpError } = require('./utils/response')

const app = express()
app.disable('x-powered-by')
app.use((req, res, next) => { res.set({ 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'same-origin' }); next() })
app.use('/api', cors({ origin: config.clientUrl, exposedHeaders: ['Content-Disposition'] }), express.json({ limit: '200kb' }), requireBody)

app.use('/api/auth', require('./routes/auth.routes'))
app.use('/api/ideas', authenticate, require('./routes/idea.routes'))
app.use('/api/reviews', authenticate, require('./routes/review.routes'))
app.use('/api/challenges', authenticate, require('./routes/challenge.routes'))
app.use('/api/experiments', authenticate, require('./routes/experiment.routes'))
app.use('/api/analytics', authenticate, require('./routes/analytics.routes'))
app.use('/api', (req, res, next) => next(new HttpError(404, 'Not found')))

// In production the same server also delivers the built React app.
const dist = path.join(__dirname, '../../frontend/dist')
if (fs.existsSync(dist)) app.use(express.static(dist))

app.use(errors)
module.exports = app
