import { Link } from 'react-router-dom'
import { useAuth } from '../../../context/AuthContext'
import StatusBadge from '../../../components/common/StatusBadge'
import * as innovation from '../../innovation/services/innovationService'
import IdeaCard from '../components/IdeaCard'
import useVote from '../hooks/useVote'
import * as ideas from '../services/ideaService'
import { Loading } from '../../../components/common/ui'
import { STATUS, date } from '../../../services/format'
import { useData } from '../../../services/hooks'

export default function Home() {
  const home = useData(ideas.home, ['home'], 30000)
  const challenges = useData(innovation.challenges, ['challenges'])
  const vote = useVote(home.reload)
  const { user } = useAuth()
  return (
    <Loading state={home}>{d => <>
      <section className="hero">
        <div><h1>One idea can create meaningful value.</h1>
          <p>Hello {user.name.split(' ')[0]}. Share a problem worth solving for our customers or for Incture. Let's innovate together!</p>
          <div className="row"><Link className="btn spark" to="/submit">Submit an idea</Link><Link className="btn ghost" to="/explore">Explore ideas</Link></div></div>
        <div className="hero-num"><b>{d.total}</b><span>ideas shared so far</span></div>
      </section>
      <section className="card">
        <h2>From idea to impact</h2>
        <div className="pipeline">{d.pipeline.map((p, i) => <Link key={p.status} to={`/explore?status=${p.status}`}><small>{i + 1}</small><b>{p.count}</b><span>{STATUS[p.status]}</span></Link>)}</div>
      </section>
      <div className="split">
        <div className="stack">
          <h2>Trending with colleagues</h2>
          <div className="cards">{d.trending.map(i => <IdeaCard key={i.id} idea={i} onVote={vote} />)}</div>
          <section className="card"><h2>Recently submitted</h2>
            <div className="scroll"><table><thead><tr><th>Idea</th><th>By</th><th>Status</th><th>Date</th></tr></thead><tbody>
              {d.recent.map(i => <tr key={i.id}><td><Link to={`/ideas/${i.id}`}>{i.title}</Link></td><td>{i.author}</td><td><StatusBadge status={i.status} /></td><td>{date(i.submittedAt)}</td></tr>)}
            </tbody></table></div></section>
        </div>
        <aside className="stack">
          <section className="card"><h2>Waiting on you</h2>
            <Link to="/review">{d.actions.reviews} idea(s) to evaluate</Link>
            <Link to="/mine">{d.actions.changes} idea(s) need changes</Link>
            <Link to="/mine">{d.actions.drafts} draft(s) to finish</Link></section>
          <section className="card"><h2>Open challenges</h2>
            {challenges.data?.items.filter(c => c.open).map(c => <Link key={c.id} to="/challenges" className="line"><b>{c.title}</b><small className="muted">Closes {date(c.closesOn)} · {c.ideas} idea(s)</small></Link>)}</section>
        </aside>
      </div>
    </>}</Loading>
  )
}
