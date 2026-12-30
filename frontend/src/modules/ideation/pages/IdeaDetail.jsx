import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import StatusBadge from '../../../components/common/StatusBadge'
import ReviewPanel from '../../review/components/ReviewPanel'
import DeliveryPanel from '../../review/components/DeliveryPanel'
import ValuePanel from '../../analytics/components/ValuePanel'
import * as ideas from '../services/ideaService'
import { Loading, Journey, Avatar } from '../../../components/common/ui'
import { date, inr, num, saveFile } from '../../../services/format'
import { useData, useAction } from '../../../services/hooks'

export default function IdeaDetail() {
  const { id } = useParams()
  return <Detail key={id} id={id} />   // fresh state for every idea
}

function Detail({ id }) {
  const state = useData(() => ideas.detail(id), [id], 20000)
  const [run, busy] = useAction()
  const [text, setText] = useState('')
  const [tab, setTab] = useState('discussion')
  const act = async (fn, message) => { const ok = await run(fn, message); if (ok) state.reload(); return ok }
  return (
    <Loading state={state}>{idea => <>
      <p className="crumb"><Link to="/explore">Explore</Link> / {idea.number}</p>
      <header className="head">
        <div><div className="row"><StatusBadge status={idea.status} /><span className="chip">{idea.category}</span><span className="chip">{idea.ideaType}</span></div>
          <h1>{idea.title}</h1>
          <p className="muted">By {idea.author?.name} on {date(idea.submittedAt)}{idea.challenge && <> · for “{idea.challenge.title}”</>}</p></div>
        <div className="row">
          <button className={`vote big ${idea.voted ? 'on' : ''}`} disabled={!idea.can.vote || busy} onClick={() => act(() => ideas.vote(id))} aria-pressed={idea.voted}>▲ {idea.votes} votes</button>
          <button className="btn" onClick={() => act(() => ideas.follow(id))}>{idea.following ? 'Following' : 'Follow'} · {idea.followers}</button>
          {idea.can.edit && <Link className="btn primary" to={`/submit/${id}`}>Edit and resubmit</Link>}
        </div>
      </header>
      <Journey status={idea.status} />
      {['CHANGES_REQUESTED', 'REJECTED', 'PARKED'].includes(idea.status) && <div className="card warn"><b>{idea.activities.find(a => a.status === idea.status)?.note || 'See the history for details.'}</b></div>}
      <div className="split">
        <div className="stack">
          <section className="card">
            <h3>Business problem</h3><p className="pre">{idea.problem}</p>
            <h3>Proposed solution</h3><p className="pre">{idea.solution}</p>
            <h3>Expected benefits</h3><p className="pre">{idea.benefits || '—'}</p>
            {idea.risks && <><h3>Risks and dependencies</h3><p className="pre">{idea.risks}</p></>}
            <div className="facts">
              <span><small>Estimated value</small>{inr(idea.estimatedValue)}</span><span><small>Hours per year</small>{num(idea.estimatedHours)}</span>
              <span><small>Effort</small>{idea.effort}</span><span><small>Customer</small>{idea.customer || '—'}</span>
            </div>
            {idea.attachments.map(a => <button key={a.id} className="link" onClick={() => run(async () => saveFile(a.fileName, await ideas.download(a.id)))}>📎 {a.fileName}</button>)}
          </section>
          <ReviewPanel idea={idea} act={act} />
          <section className="card">
            <div className="tabs">{[['discussion', `Discussion (${idea.comments.length})`], ['history', 'History']].map(([k, n]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{n}</button>)}</div>
            {tab === 'discussion' ? <>
              {idea.comments.map(c => <div key={c.id} className="comment"><Avatar name={c.user?.name} /><div><b>{c.user?.name}</b> <small className="muted">{date(c.createdAt)}</small><p className="pre">{c.text}</p></div></div>)}
              <textarea rows={2} maxLength={2000} aria-label="Comment" placeholder="Add a question, experience or suggestion" value={text} onChange={e => setText(e.target.value)} />
              <button className="btn primary" disabled={!text.trim() || busy} onClick={async () => { if (await act(() => ideas.comment(id, text))) setText('') }}>Post comment</button>
            </> : <ul className="timeline">{idea.activities.map(a => <li key={a.id}><b>{a.action}</b><small className="muted">{a.user?.name} · {date(a.createdAt)}</small>{a.note && <p>{a.note}</p>}</li>)}</ul>}
          </section>
        </div>
        <aside className="stack">
          <section className="card"><h2>Ownership</h2>
            <dl><div><dt>Submitter</dt><dd>{idea.author?.name}</dd></div><div><dt>Sponsor</dt><dd>{idea.sponsor?.name || 'Not assigned'}</dd></div>
              <div><dt>Lead</dt><dd>{idea.lead?.name || 'Not assigned'}</dd></div><div><dt>Team</dt><dd>{idea.team.map(t => t.name).join(', ') || '—'}</dd></div>
              <div><dt>Reviewers</dt><dd>{idea.reviewers.map(t => t.name).join(', ') || '—'}</dd></div><div><dt>Target date</dt><dd>{date(idea.targetDate)}</dd></div></dl></section>
          <DeliveryPanel idea={idea} act={act} />
          <ValuePanel idea={idea} act={act} />
        </aside>
      </div>
    </>}</Loading>
  )
}
