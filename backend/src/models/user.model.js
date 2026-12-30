const toUser = (r, roles = []) => r && {
  id: r.id, email: r.email, name: r.name, department: r.department || '', title: r.job_title || '',
  skills: r.skills || '', isExpert: !!r.is_expert, roles
}   // password_hash is deliberately never mapped
module.exports = { toUser, ROLES: ['REVIEWER', 'ADMIN'] }
