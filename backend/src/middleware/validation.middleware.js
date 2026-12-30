const multer = require('multer')
const { HttpError } = require('../utils/response')

// Files are held in memory and stored in HANA, so they survive redeployments.
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024, files: 1 } }).single('file')

const requireBody = (req, res, next) => {
  if (req.body === undefined || req.body === null) req.body = {}
  next()
}
const loginAttempts = new Map()
/** Slows password guessing: 10 failures per address and e-mail in 15 minutes. */
const limitLogin = (req, res, next) => {
  const key = `${req.ip}|${String(req.body?.email).toLowerCase()}`
  const entry = loginAttempts.get(key)
  if (entry && entry.until > Date.now() && entry.count >= 10) return next(new HttpError(429, 'Too many attempts. Try again in 15 minutes.'))
  res.on('finish', () => {
    if (res.statusCode === 200) return loginAttempts.delete(key)
    const current = loginAttempts.get(key)
    loginAttempts.set(key, current && current.until > Date.now() ? { ...current, count: current.count + 1 } : { count: 1, until: Date.now() + 9e5 })
  })
  next()
}
module.exports = { upload, requireBody, limitLogin }
