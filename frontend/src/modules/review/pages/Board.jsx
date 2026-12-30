import { Link } from 'react-router-dom'
import * as reviews from '../services/reviewService'
import { Loading, Head } from '../../../components/common/ui'
import { STATUS, date } from '../../../services/format'
import { useData } from '../../../services/hooks'

export default function Board() {
  const state = useData(reviews.board, ['board'], 20000)
  return <>
    <Head title="Implementation board" sub="Approved ideas on their way to measurable value" />
    <Loading state={state}>{d => <div className="board">
      {['APPROVED', 'POC', 'IMPLEMENTATION', 'VALUE_REALISED'].map(s => {
        const cards = d.items.filter(i => i.status === s)
        return <section key={s} className="column"><h3>{STATUS[s]} <span className="chip">{cards.length}</span></h3>
          {cards.map(c => <Link key={c.id} to={`/ideas/${c.id}`} className="card">
            <b>{c.title}</b><small className="muted">Lead: {c.lead || '—'} · Due {date(c.targetDate)}</small>
            {s === 'IMPLEMENTATION' && <><div className="bar"><i style={{ width: `${c.progress}%` }} /></div><small className={c.health === 'On track' ? 'muted' : 'danger'}>{c.progress}% · {c.health}</small></>}
          </Link>)}
        </section>
      })}
    </div>}</Loading>
  </>
}
