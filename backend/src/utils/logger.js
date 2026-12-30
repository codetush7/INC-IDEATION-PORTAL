const write = (level, message) => process.env.NODE_ENV !== 'test' && console[level](`${new Date().toISOString()} ${level.toUpperCase()} ${message}`)
module.exports = { info: m => write('log', m), error: m => write('error', m) }
