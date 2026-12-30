import { useState } from 'react'
import { Link } from 'react-router-dom'
import StatusBadge from '../../../components/common/StatusBadge'
import * as reviews from '../services/reviewService'
import { Loading, Head, Empty } from '../../../components/common/ui'
import { downloadCsv } from '../../../services/format'
import { useData } from '../../../services/hooks'

const TABS = [['new', 'New'], ['review', 'Expert review'], ['changes', 'Needs changes'], ['decided', 'Decided']]

export default function ReviewQueue() {
  const [tab, setTab] = useState('new')
  const [onlyMine, setOnlyMine] = useState(false)
  const state = useData(() => reviews.queue(tab), [tab], 20000)
  return (
    <Loading state={state}>{d => {
      const items = d.items.filter(i => !onlyMine || i.assignedToMe)
      return <>
        <Head title="Review queue" sub="Screen, assign, score and decide. Oldest first.">
          <label className="check"><input type="checkbox" checked={onlyMine} onChange={e => setOnlyMine(e.target.checked)} /> Assigned to me</label>
          <button className="btn" disabled={!items.length} onClick={() => downloadCsv('review-queue.csv', items, [['number', 'Number'], ['title', 'Title'], ['category', 'Category'], ['status', 'Status'], ['author', 'Submitter'], ['score', 'Score'], ['votes', 'Votes'], ['ageDays', 'Age (days)']])}>Export CSV</button>
        </Head>
        <div className="tabs">{TABS.map(([k, n]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{n} · {d.counts[k]}</button>)}</div>
        {items.length ? items.map(i => <article key={i.id} className="card row between">
          <div><Link to={`/ideas/${i.id}`}><b>{i.title}</b></Link><div className="muted">{i.category} · {i.author} · {i.ageDays} days old · ▲ {i.votes} · 💬 {i.comments}</div>
            <div className="row tight"><StatusBadge status={i.status} /><small className="muted">Reviewers: {i.reviewers.join(', ') || 'none yet'}</small></div></div>
          <div className="row"><span className="score"><small className="muted">Score</small><b>{i.score ?? '—'}</b></span><Link className="btn primary" to={`/ideas/${i.id}`}>Open</Link></div>
        </article>) : <Empty>Nothing in this list.</Empty>}
      </>
    }}</Loading>
  )
}
