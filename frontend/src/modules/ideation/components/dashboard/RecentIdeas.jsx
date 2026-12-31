import { useState } from 'react'
import { Link } from 'react-router-dom'
import Panel from '../../../../components/common/Panel'
import StatusBadge from '../../../../components/common/StatusBadge'
import { useData } from '../../../../services/hooks'
import { STATUS } from '../../../../services/format'
import * as ideas from '../../services/ideaService'

const SHOWN = 8

export default function RecentIdeas({ status, onClear }) {
  const [category, setCategory] = useState('')
  const [sort, setSort] = useState('')
  const categories = useData(ideas.categories, ['categories']).data || []
  const state = useData(() => ideas.list({ status: status || undefined, category: category || undefined, sort: sort || undefined }), [status, category, sort], 30000)

  const filters = (
    <div className="filters-inline">
      {status && <button className="link" onClick={onClear}>Show all stages</button>}
      <select aria-label="Filter by category" value={category} onChange={e => setCategory(e.target.value)}>
        <option value="">All categories</option>{categories.map(c => <option key={c}>{c}</option>)}</select>
      <select aria-label="Sort ideas" value={sort} onChange={e => setSort(e.target.value)}>
        <option value="">Newest first</option><option value="votes">Most voted</option><option value="score">Highest score</option></select>
    </div>
  )
  return (
    <Panel title={status ? `Ideas: ${STATUS[status]}` : 'Recent ideas'} actions={filters} state={state} lines={8}
      isEmpty={d => !d.items.length} empty="No ideas match these filters.">{d => <>
      <div className="scroll"><table className="responsive-table">
        <thead><tr><th>Idea</th><th>Category</th><th>Submitted by</th><th>Current stage</th><th>Score</th><th>Votes</th></tr></thead>
        <tbody>{d.items.slice(0, SHOWN).map(i => <tr key={i.id}>
          <td data-label="Idea"><Link to={i.status === 'DRAFT' ? `/submit/${i.id}` : `/ideas/${i.id}`}>{i.title}</Link></td>
          <td data-label="Category">{i.category}</td>
          <td data-label="Submitted by">{i.author}</td>
          <td data-label="Current stage"><StatusBadge status={i.status} /></td>
          <td data-label="Score">{i.score ?? <span className="muted" title="Not scored yet">—</span>}</td>
          <td data-label="Votes">{i.votes}</td>
        </tr>)}</tbody>
      </table></div>
      <Link to={status ? `/explore?status=${status}` : '/explore'}>View all in Explore ideas ({d.total})</Link>
    </>}</Panel>
  )
}
