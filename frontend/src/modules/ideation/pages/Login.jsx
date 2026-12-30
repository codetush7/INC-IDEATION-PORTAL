import { useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../../context/AuthContext'
import Button from '../../../components/common/Button'
import { Field } from '../../../components/common/ui'

export default function Login() {
  const { user, login } = useAuth()
  const location = useLocation()
  const [f, setF] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  if (user) return <Navigate to={location.state?.from || '/'} replace />
  const submit = async e => {
    e.preventDefault(); setBusy(true); setError('')
    try { await login(f.email, f.password) } catch (err) { setError(err.message); setBusy(false) }
  }
  return (
    <div className="login">
      <form className="card" onSubmit={submit}>
        <div className="row tight"><span className="mark">I</span><h1>Ideation &amp; Value Portal</h1></div>
        <p className="muted">One idea can create meaningful value. Let's innovate together!</p>
        <Field label="Work e-mail"><input type="email" required autoComplete="username" value={f.email} onChange={e => setF({ ...f, email: e.target.value })} /></Field>
        <Field label="Password"><input type="password" required autoComplete="current-password" value={f.password} onChange={e => setF({ ...f, password: e.target.value })} /></Field>
        {error && <p className="danger" role="alert">{error}</p>}
        <Button type="submit" variant="primary" disabled={busy}>Sign in</Button>
        {import.meta.env.DEV && <small className="muted">Local demo: asha, karan (employees), ravi (reviewer), meera (admin) @demo.local · password Demo@123</small>}
      </form>
    </div>
  )
}
