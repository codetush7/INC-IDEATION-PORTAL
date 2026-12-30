const logger = require('../utils/logger')

module.exports = function errors(err, req, res, next) {
  const status = err.code === 'LIMIT_FILE_SIZE' ? 413 : err.status || (/unique|constraint/i.test(err.message) ? 409 : 500)
  if (status === 500) logger.error(err.stack || err.message)
  const message = status === 500 ? 'Something went wrong' : status === 413 ? 'Files must be 5 MB or smaller' : status === 409 ? 'This was already recorded' : err.message
  res.status(status).json({ success: false, message, data: null })
}
