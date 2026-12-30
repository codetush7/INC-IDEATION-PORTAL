// Creates the tables. SQLite is reset each time; on HANA run it once on an empty schema.
const fs = require('node:fs')
const path = require('node:path')
const config = require('../src/config/environment')

const statements = file => fs.readFileSync(file, 'utf8').replace(/^\s*--.*$/gm, '').split(/;\s*$/m).map(s => s.trim()).filter(Boolean)

async function setup(db, { demo = false } = {}) {
  const dir = path.join(__dirname, '../database')
  const files = fs.readdirSync(path.join(dir, 'schema')).sort().map(f => path.join(dir, 'schema', f))
  if (demo) files.push(path.join(dir, 'seed/initial-data.sql'))
  await db.transaction(async () => {
    for (const file of files) for (const sql of statements(file)) await db.query(sql, [])
  })
}
module.exports = setup

if (require.main === module) {
  const demo = process.argv.includes('--demo')
  if (demo && config.production) throw new Error('Demo users must not be loaded into production')
  if (config.dbClient === 'sqlite' && config.sqliteFile !== ':memory:') fs.rmSync(path.resolve(__dirname, '..', config.sqliteFile), { force: true })
  const db = require('../src/config/hana')
  setup(db, { demo }).then(() => console.log(`Database ready (${config.dbClient}${demo ? ', with demo data' : ''})`))
    .catch(e => { console.error(e.message); process.exitCode = 1 }).finally(() => db.close())
}
