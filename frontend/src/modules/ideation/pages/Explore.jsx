import { useSearchParams } from 'react-router-dom'
import IdeaCard from '../components/IdeaCard'
import useVote from '../hooks/useVote'
import * as ideas from '../services/ideaService'
import { Loading, Head, Empty } from '../../../components/common/ui'
import { STAGES, STATUS } from '../../../services/format'
import { useData } from '../../../services/hooks'

export default function Explore() {
  const [params, setParams] = useSearchParams()
  const f = Object.fromEntries(params)
  const state = useData(() => ideas.list(f), [f])
  const categories = useData(ideas.categories, ['categories']).data || []
  const vote = useVote(state.reload)
  const set = (k, v) => { const next = { ...f, [k]: v }; if (k !== 'page') delete next.page; if (!v) delete next[k]; setParams(next, { replace: true }) }
  const select = (key, label, options) => (
    <select aria-label={label} value={f[key] || ''} onChange={e => set(key, e.target.value)}>
      <option value="">{label}</option>{options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>
  )
  return <>
    <Head title="Explore ideas" sub="Find, support and build on what colleagues have shared" />
    <div className="filters">
      <input type="search" placeholder="Search title, problem, tag or person" value={f.q || ''} onChange={e => set('q', e.target.value)} />
      {select('category', 'All categories', categories.map(c => [c, c]))}
      {select('status', 'All stages', [...STAGES, 'CHANGES_REQUESTED', 'REJECTED', 'PARKED'].map(s => [s, STATUS[s]]))}
      {select('scope', 'Everyone', [['following', 'Ideas I follow'], ['mine', 'My ideas']])}
      {select('sort', 'Newest first', [['votes', 'Most voted'], ['score', 'Highest score']])}
    </div>
    <Loading state={state}>{d => <>
      {d.items.length ? <div className="cards">{d.items.map(i => <IdeaCard key={i.id} idea={i} onVote={vote} />)}</div> : <Empty>No ideas match these filters.</Empty>}
      <div className="row between"><small className="muted">{d.total} idea(s)</small>
        <span className="row tight"><button className="btn" disabled={d.page <= 1} onClick={() => set('page', d.page - 1)}>Previous</button>
          <span>{d.page} / {d.pages}</span><button className="btn" disabled={d.page >= d.pages} onClick={() => set('page', d.page + 1)}>Next</button></span></div>
    </>}</Loading>
  </>
}
