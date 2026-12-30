// The one database connection used by all repositories.
// DB_CLIENT=hana uses @sap/hana-client; sqlite (built into Node) is for laptops and tests.
const path = require('node:path')
const { AsyncLocalStorage } = require('node:async_hooks')
const config = require('./environment')

const txStore = new AsyncLocalStorage()

// HANA returns upper-case column names and space-separated UTC timestamps.
const TIMESTAMP = /^(\d{4}-\d\d-\d\d) (\d\d:\d\d:\d\d)(\.\d+)?$/
const normalise = row => Object.fromEntries(Object.entries(row).map(([k, v]) => {
  const m = typeof v === 'string' && v.match(TIMESTAMP)
  return [k.toLowerCase(), m ? `${m[1]}T${m[2]}Z` : v]
}))

function sqliteDriver() {
  const { DatabaseSync } = require('node:sqlite')
  const file = config.sqliteFile === ':memory:' ? ':memory:' : path.resolve(__dirname, '../..', config.sqliteFile)
  const db = new DatabaseSync(file)
  let queue = Promise.resolve()
  // One connection: run transactions one at a time so requests never share one.
  const lock = fn => { const run = queue.then(fn); queue = run.catch(() => {}); return run }
  const exec = (sql, params) => {
    const statement = db.prepare(sql)
    return /^\s*select/i.test(sql) ? statement.all(...params).map(normalise) : statement.run(...params).changes
  }
  return {
    query: (sql, params) => txStore.getStore() ? Promise.resolve(exec(sql, params)) : lock(() => exec(sql, params)),
    transaction: fn => lock(async () => {
      db.exec('BEGIN')
      try { const result = await txStore.run(true, fn); db.exec('COMMIT'); return result }
      catch (e) { db.exec('ROLLBACK'); throw e }
    }),
    close: async () => db.close()
  }
}

function hanaDriver() {
  const hana = require('@sap/hana-client')
  const { host, port, user, password, schema } = config.hana
  if (!host || !user || !password || !schema) throw new Error('Set HANA_HOST, HANA_USER, HANA_PASSWORD and HANA_SCHEMA')
  const idle = []
  const call = (target, method, ...args) => new Promise((ok, fail) => target[method](...args, (err, res) => err ? fail(err) : ok(res)))
  const acquire = async () => {
    const pooled = idle.pop()
    if (pooled) return pooled
    const conn = hana.createConnection()
    await call(conn, 'connect', { serverNode: `${host}:${port}`, uid: user, pwd: password, currentSchema: schema, encrypt: 'true' })
    return conn
  }
  const release = conn => { if (idle.length < 10) idle.push(conn); else conn.disconnect(() => {}) }
  const exec = async (conn, sql, params) => {
    const result = await call(conn, 'exec', sql, params)
    return Array.isArray(result) ? result.map(normalise) : result
  }
  return {
    async query(sql, params) {
      const tx = txStore.getStore()
      if (tx) return exec(tx, sql, params)
      const conn = await acquire()
      try { const r = await exec(conn, sql, params); release(conn); return r }
      catch (e) { conn.disconnect(() => {}); throw e }   // drop it: it may be broken
    },
    async transaction(fn) {
      const conn = await acquire()
      conn.setAutoCommit(false)
      try {
        const result = await txStore.run(conn, fn)
        await call(conn, 'commit')
        conn.setAutoCommit(true)
        release(conn)
        return result
      } catch (e) {
        await call(conn, 'rollback').catch(() => {})
        conn.disconnect(() => {})
        throw e
      }
    },
    close: async () => idle.splice(0).forEach(c => c.disconnect())
  }
}

const driver = config.dbClient === 'hana' ? hanaDriver() : sqliteDriver()
module.exports = driver
