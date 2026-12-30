const { fail } = require('../utils/response')

function text(value, name, max, required = false) {
  const v = String(value ?? '').trim()
  if (required && !v) fail(400, `${name} is required`)
  if (v.length > max) fail(400, `${name} must be at most ${max} characters`)
  return v
}
function number(value, name, max = 1e12) {
  if (value === null || value === undefined || value === '') return 0
  const n = Number(value)
  if (!Number.isFinite(n) || n < 0 || n > max) fail(400, `${name} must be a number between 0 and ${max}`)
  return n
}
function url(value) {
  const v = text(value, 'Link', 500)
  if (v && !/^https?:\/\//i.test(v)) fail(400, 'Links must start with http:// or https://')
  return v
}
function date(value, name) {
  if (!value) return null
  if (!/^\d{4}-\d\d-\d\d$/.test(value)) fail(400, `${name} must be a date (YYYY-MM-DD)`)
  return value
}
module.exports = { text, number, url, date }
