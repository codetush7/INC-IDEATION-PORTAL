import { useState } from 'react'
import { useAuth } from '../../../context/AuthContext'
import * as analytics from '../services/analyticsService'
import { Loading, Head, Avatar } from '../../../components/common/ui'
import { useData, useAction } from '../../../services/hooks'

export default function Leaderboard() {
  const state = useData(analytics.leaderboard, ['leaderboard'])
  const { user } = useAuth()
  const [to, setTo] = useState('')
  const [message, setMessage] = useState('')
  const [run] = useAction()
  return (
    <Loading state={state}>{d => <>
      <Head title="Leaderboard and recognition" sub="Points: submit 10 · each vote 2 · approval 50 · value realised 150 (lead 100) · co-creator 15 · asset reuse 5" />
      <div className="split">
        <section className="card scroll"><table><thead><tr><th>#</th><th>Innovator</th><th>Ideas</th><th>Badges</th><th>Points</th></tr></thead><tbody>
          {d.items.map((u, i) => <tr key={u.id}><td>{['🥇', '🥈', '🥉'][i] || i + 1}</td><td><span className="row tight"><Avatar name={u.name} />{u.name}</span></td><td>{u.ideas}</td><td>{u.badges.map(b => <span key={b} className="chip">{b}</span>)}</td><td><b>{u.points}</b></td></tr>)}
        </tbody></table></section>
        <aside className="stack">
          <form className="card" onSubmit={async e => { e.preventDefault(); if (await run(() => analytics.sendKudos({ to, message }), 'Kudos sent')) { setMessage(''); state.reload() } }}>
            <h2>Send kudos</h2>
            <select required aria-label="Colleague" value={to} onChange={e => setTo(e.target.value)}><option value="">Choose a colleague…</option>{user.people.filter(p => p.id !== user.id).map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
            <textarea required aria-label="Message" maxLength={300} placeholder="What did they do well?" value={message} onChange={e => setMessage(e.target.value)} />
            <button className="btn primary">Send</button></form>
          <section className="card"><h2>Recent kudos</h2>{d.kudos.map(k => <p key={k.id}><b>{k.to}</b> from {k.from}: {k.message}</p>)}{!d.kudos.length && <p className="muted">Be the first to thank someone.</p>}</section>
        </aside>
      </div>
    </>}</Loading>
  )
}
