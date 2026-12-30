import { useState } from 'react'
import { Link } from 'react-router-dom'
import SimpleForm from '../components/SimpleForm'
import * as innovation from '../services/innovationService'
import { Loading, Head, Empty, Avatar } from '../../../components/common/ui'
import { useData, useAction } from '../../../services/hooks'

export default function Collaborate() {
  const state = useData(innovation.collaboration, ['collaboration'], 20000)
  const [q, setQ] = useState('')
  const experts = useData(() => innovation.experts(q), [q])
  const [run] = useAction()
  const act = async (fn, msg) => { if (await run(fn, msg)) state.reload() }
  return (
    <Loading state={state}>{d => <>
      <Head title="Collaboration hub" sub="Find co-creators and experts">
        <SimpleForm title="Ask for co-creators" onDone={state.reload} submit={f => innovation.requestHelp(f)}
          fields={[['idea', 'Your idea', 'select', d.myIdeas.map(i => [i.id, i.title]), true], ['skills', 'Skills needed', 'text', null, true], ['message', 'What help do you need?', 'area', null, true]]} />
      </Head>
      <div className="split">
        <div className="stack">
          {d.items.length ? d.items.map(r => <article key={r.id} className="card">
            <Link to={`/ideas/${r.ideaId}`}><b>{r.ideaTitle}</b></Link><p>{r.message}</p><small className="muted">{r.user} is looking for: {r.skills} · {r.offerCount} offer(s)</small>
            {!r.own && <button className="btn primary" disabled={r.offered} onClick={() => act(() => innovation.offerHelp(r.id, 'I would like to help'), 'Offer sent')}>{r.offered ? 'Offer sent' : 'I can help'}</button>}
            {r.offers.map(o => <div key={o.userId} className="row between"><span>{o.name} <small className="muted">{o.skills}</small></span>
              {o.status === 'Pending' ? <span className="row tight"><button className="btn" onClick={() => act(() => innovation.answerOffer(r.id, o.userId, true), 'Added to the team')}>Accept</button>
                <button className="link" onClick={() => act(() => innovation.answerOffer(r.id, o.userId, false))}>Decline</button></span> : <span className="chip">{o.status}</span>}</div>)}
          </article>) : <Empty>No open requests.</Empty>}
        </div>
        <aside className="card"><h2>Find an expert</h2><input type="search" aria-label="Search experts" placeholder="Skill, name or department" value={q} onChange={e => setQ(e.target.value)} />
          {experts.data?.items.map(u => <div key={u.id} className="comment"><Avatar name={u.name} /><div><b>{u.name}</b><br /><small className="muted">{u.title} · {u.department}<br />{u.skills}</small><br /><a href={`mailto:${u.email}`}>Contact</a></div></div>)}
        </aside>
      </div>
    </>}</Loading>
  )
}
