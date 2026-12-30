import { useState } from 'react'
import { useAuth } from '../../../context/AuthContext'
import * as auth from '../../../services/authService'
import * as analytics from '../../analytics/services/analyticsService'
import { Head, Field, Stat } from '../../../components/common/ui'
import { useData, useAction } from '../../../services/hooks'

export default function Profile() {
  const { user, reload } = useAuth()
  const [f, setF] = useState(user)
  const [run, busy] = useAction()
  const bind = k => ({ value: f[k] || '', onChange: e => setF({ ...f, [k]: e.target.value }) })
  const points = useData(analytics.leaderboard, ['leaderboard']).data?.items.find(x => x.id === user.id)
  return <>
    <Head title="My profile" sub="Colleagues find you as a co-creator through your skills" />
    <div className="cards"><Stat label="Points" value={points?.points || 0} /><Stat label="Ideas submitted" value={points?.ideas || 0} /><Stat label="Badges" value={points?.badges.length || 0} note={points?.badges.join(', ')} /></div>
    <form className="card narrow" onSubmit={async e => { e.preventDefault(); if (await run(() => auth.updateProfile(f), 'Profile saved')) reload() }}>
      <Field label="Department"><input {...bind('department')} /></Field>
      <Field label="Job title"><input {...bind('title')} /></Field>
      <Field label="Skills" hint="Comma separated"><input {...bind('skills')} /></Field>
      <label className="check"><input type="checkbox" checked={!!f.isExpert} onChange={e => setF({ ...f, isExpert: e.target.checked })} /> List me as an expert</label>
      <button className="btn primary" disabled={busy}>Save profile</button>
    </form>
    <Password />
    {user.roles.includes('ADMIN') && <NewUser onDone={reload} />}
  </>
}

function Password() {
  const empty = { current: '', next: '' }
  const [f, setF] = useState(empty)
  const [run, busy] = useAction()
  return (
    <form className="card narrow" onSubmit={async e => { e.preventDefault(); if (await run(() => auth.changePassword(f), 'Password changed')) setF(empty) }}>
      <h2>Change password</h2>
      <Field label="Current password"><input type="password" required value={f.current} onChange={e => setF({ ...f, current: e.target.value })} /></Field>
      <Field label="New password" hint="At least 8 characters"><input type="password" required minLength={8} value={f.next} onChange={e => setF({ ...f, next: e.target.value })} /></Field>
      <button className="btn primary" disabled={busy}>Change password</button>
    </form>
  )
}

function NewUser({ onDone }) {
  const empty = { name: '', email: '', department: '', password: '', reviewer: false, admin: false }
  const [f, setF] = useState(empty)
  const [run, busy] = useAction()
  const bind = k => ({ value: f[k], onChange: e => setF({ ...f, [k]: e.target.value }) })
  const tick = k => ({ type: 'checkbox', checked: f[k], onChange: e => setF({ ...f, [k]: e.target.checked }) })
  const submit = async e => {
    e.preventDefault()
    const roles = [f.reviewer && 'REVIEWER', f.admin && 'ADMIN'].filter(Boolean)
    if (await run(() => auth.createUser({ ...f, roles }), 'Account created')) { setF(empty); onDone() }
  }
  return (
    <form className="card narrow" onSubmit={submit}>
      <h2>Add an employee (admin)</h2>
      <Field label="Name"><input required {...bind('name')} /></Field>
      <Field label="Work e-mail"><input type="email" required {...bind('email')} /></Field>
      <Field label="Department"><input {...bind('department')} /></Field>
      <Field label="Temporary password"><input type="password" required minLength={8} {...bind('password')} /></Field>
      <label className="check"><input {...tick('reviewer')} /> Reviewer</label>
      <label className="check"><input {...tick('admin')} /> Admin</label>
      <button className="btn primary" disabled={busy}>Create account</button>
    </form>
  )
}
