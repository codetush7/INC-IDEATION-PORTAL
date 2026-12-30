// Parameterised SQL only. Table and column names come from code, never from a request.
const db = require('../config/hana')
const { randomUUID } = require('node:crypto')

const now = () => new Date().toISOString().slice(0, 19).replace('T', ' ')
const where = criteria => {
  const keys = Object.keys(criteria)
  return { sql: keys.length ? ` WHERE ${keys.map(k => `${k} = ?`).join(' AND ')}` : '', params: keys.map(k => criteria[k]) }
}
const find = (table, criteria = {}, order) => {
  const w = where(criteria)
  return db.query(`SELECT * FROM ${table}${w.sql}${order ? ` ORDER BY ${order}` : ''}`, w.params)
}
const one = async (table, criteria) => (await find(table, criteria))[0]
const insert = (table, row) => {
  const keys = Object.keys(row)
  return db.query(`INSERT INTO ${table} (${keys.join(', ')}) VALUES (${keys.map(() => '?').join(', ')})`, keys.map(k => row[k] ?? null))
}
const update = (table, changes, criteria) => {
  const keys = Object.keys(changes), w = where(criteria)
  return db.query(`UPDATE ${table} SET ${keys.map(k => `${k} = ?`).join(', ')}${w.sql}`, [...keys.map(k => changes[k] ?? null), ...w.params])
}
const remove = (table, criteria) => { const w = where(criteria); return db.query(`DELETE FROM ${table}${w.sql}`, w.params) }

module.exports = { db, find, one, insert, update, remove, now, id: randomUUID, tx: fn => db.transaction(fn) }
