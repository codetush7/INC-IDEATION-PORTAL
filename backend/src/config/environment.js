require('dotenv').config({ quiet: true })

const env = process.env
const production = env.NODE_ENV === 'production'
const PLACEHOLDER = 'replace-with-a-long-random-string'

if (production && (!env.JWT_SECRET || env.JWT_SECRET === PLACEHOLDER || env.JWT_SECRET.length < 32)) {
  throw new Error('Set JWT_SECRET to a random value of at least 32 characters in production')
}

module.exports = {
  production,
  port: Number(env.PORT || 5000),
  dbClient: env.DB_CLIENT || 'sqlite',
  sqliteFile: env.SQLITE_FILE || 'portal.sqlite',
  hana: { host: env.HANA_HOST, port: env.HANA_PORT || '443', user: env.HANA_USER, password: env.HANA_PASSWORD, schema: env.HANA_SCHEMA },
  // Development fallback is random per start, so no shared secret ships with the code.
  jwtSecret: env.JWT_SECRET && env.JWT_SECRET !== PLACEHOLDER ? env.JWT_SECRET : require('node:crypto').randomBytes(32).toString('hex'),
  jwtExpiry: env.JWT_EXPIRY || '1d',
  clientUrl: env.CLIENT_URL || 'http://localhost:5173'
}
