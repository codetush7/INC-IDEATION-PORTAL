const ok = (res, data = null, message = 'OK', status = 200) => res.status(status).json({ success: true, message, data })

class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status }
}
const fail = (status, message) => { throw new HttpError(status, message) }

/** Wraps a controller so it only has to return data. */
const handle = (fn, message, status) => async (req, res, next) => {
  try { ok(res, await fn(req), message, status) } catch (e) { next(e) }
}

module.exports = { ok, fail, handle, HttpError }
