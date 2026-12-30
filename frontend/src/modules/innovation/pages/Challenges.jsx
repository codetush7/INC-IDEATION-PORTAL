import { Link } from 'react-router-dom'
import { useAuth } from '../../../context/AuthContext'
import SimpleForm from '../components/SimpleForm'
import * as innovation from '../services/innovationService'
import { Loading, Head, Empty } from '../../../components/common/ui'
import { date } from '../../../services/format'
import { useData, useAction } from '../../../services/hooks'

export default function Challenges() {
  const state = useData(innovation.challenges, ['challenges'])
  const { user } = useAuth()
  const [run] = useAction()
  return <>
    <Head title="Innovation challenges" sub="Focused problems looking for your ideas">
      {user.roles.includes('ADMIN') && <SimpleForm title="New challenge" onDone={state.reload} submit={f => innovation.createChallenge(f)}
        fields={[['title', 'Title', 'text', null, true], ['description', 'Description', 'area', null, true], ['theme', 'Theme'], ['reward', 'Recognition'], ['closesOn', 'Closing date', 'date']]} />}
    </Head>
    <Loading state={state}>{d => d.items.length ? <div className="cards">{d.items.map(c => <article key={c.id} className="card">
      <div className="row between"><span className="chip">{c.theme || 'Open'}</span><small className="muted">{c.open ? `Closes ${date(c.closesOn)}` : 'Closed'}</small></div>
      <h3>{c.title}</h3><p>{c.description}</p><small className="muted">Sponsor: {c.sponsor} · {c.reward}</small><small>{c.participants} joined · {c.ideas} idea(s)</small>
      {c.open && <div className="row"><button className="btn" disabled={c.joined} onClick={async () => { if (await run(() => innovation.joinChallenge(c.id), 'You joined')) state.reload() }}>{c.joined ? 'Joined' : 'Join'}</button>
        <Link className="btn primary" to={`/submit?challenge=${c.id}`}>Submit an idea</Link></div>}
    </article>)}</div> : <Empty>No challenges yet.</Empty>}</Loading>
  </>
}
