// First administrator for a new installation:
//   ADMIN_PASSWORD='...' npm run create-admin -- name@company.com "Full Name"
const db = require('../src/config/hana')
const authService = require('../src/services/auth.service')

const [email, name] = process.argv.slice(2)
authService.createUser({ email, name, password: process.env.ADMIN_PASSWORD, roles: ['ADMIN', 'REVIEWER'] })
  .then(() => console.log(`Administrator ${email} created`))
  .catch(e => { console.error(e.message); process.exitCode = 1 })
  .finally(() => db.close())
