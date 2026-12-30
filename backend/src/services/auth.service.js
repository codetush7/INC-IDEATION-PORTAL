const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const config = require('../config/environment')
const users = require('../repositories/user.repository')
const base = require('../repositories/base')
const { toUser, ROLES } = require('../models/user.model')
const { text } = require('../validators/common')
const { fail } = require('../utils/response')

const DUMMY = bcrypt.hashSync('no-such-user', 10)   // same timing for unknown e-mails
const password = value => {
  const v = String(value || '')
  if (v.length < 8 || Buffer.byteLength(v) > 72) fail(400, 'Passwords need 8 to 72 characters')
  return v
}

async function login(email, pass) {
  const row = await users.credentials(String(email || '').trim().toLowerCase())
  const match = await bcrypt.compare(String(pass || ''), row?.password_hash || DUMMY)
  if (!row || !match) fail(401, 'Wrong e-mail or password')
  const token = jwt.sign({ sub: row.id }, config.jwtSecret, { algorithm: 'HS256', expiresIn: config.jwtExpiry })
  return { token, user: await users.byId(row.id) }
}

async function createUser(d) {
  const email = text(d.email, 'E-mail', 255, true).toLowerCase()
  if (!/^\S+@\S+\.\S+$/.test(email)) fail(400, 'Enter a valid e-mail address')
  const name = text(d.name, 'Name', 120, true)
  const password_hash = await bcrypt.hash(password(d.password), 10)
  const roles = (d.roles || []).filter(r => ROLES.includes(r))
  return base.tx(async () => {
    if (await users.credentials(email)) fail(409, 'This e-mail already has an account')
    const id = base.id()
    await users.create({ id, email, name, department: text(d.department, 'Department', 80), password_hash, roles })
    return toUser({ id, email, name, department: d.department }, roles)
  })
}

async function changePassword(user, current, next) {
  const row = await users.credentials(user.email)
  if (!await bcrypt.compare(String(current || ''), row.password_hash)) fail(400, 'Current password is wrong')
  await users.update(user.id, { password_hash: await bcrypt.hash(password(next), 10) })
}

const updateProfile = (user, d) => users.update(user.id, {
  department: text(d.department, 'Department', 80), job_title: text(d.title, 'Title', 80),
  skills: text(d.skills, 'Skills', 500), is_expert: d.isExpert ? 1 : 0
})

module.exports = { login, createUser, changePassword, updateProfile }
