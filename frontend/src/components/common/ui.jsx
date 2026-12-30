// Small shared building blocks used by every module.
import { STAGES, STATUS } from '../../services/format'

export function Loading({ state, children }) {
  if (state.error) return <div className="card error">{state.error}</div>
  if (!state.data) return <p className="muted">Loading…</p>
  return children(state.data)
}
export const Head = ({ title, sub, children }) => (
  <header className="head"><div><h1>{title}</h1>{sub && <p className="muted">{sub}</p>}</div><div className="row">{children}</div></header>
)
export const Field = ({ label, children, hint }) => <label className="field"><span>{label}</span>{children}{hint && <small className="muted">{hint}</small>}</label>
export const Empty = ({ children }) => <div className="empty">{children}</div>
export const Avatar = ({ name = '?' }) => <span className="avatar" title={name}>{name.slice(0, 2).toUpperCase()}</span>
export const Stat = ({ label, value, note }) => <div className="card stat"><span className="muted">{label}</span><b>{value}</b>{note && <small className="muted">{note}</small>}</div>

/** The signature element: where an idea is on its way from idea to impact. */
export function Journey({ status }) {
  const at = STAGES.indexOf(status)
  return (
    <ol className="journey" aria-label={`Status: ${STATUS[status]}`}>
      {STAGES.map((s, i) => <li key={s} className={i < at || status === 'VALUE_REALISED' ? 'done' : i === at ? 'now' : ''}><span>{STATUS[s]}</span></li>)}
    </ol>
  )
}
