const { CRITERIA } = require('../models/review.model')
const { fail } = require('../utils/response')

module.exports = function validateRatings(scores = {}) {
  return Object.fromEntries(Object.keys(CRITERIA).map(k => {
    const v = Number(scores[k])
    if (!Number.isInteger(v) || v < 1 || v > 5) fail(400, 'Score every criterion from 1 to 5')
    return [k, v]
  }))
}
