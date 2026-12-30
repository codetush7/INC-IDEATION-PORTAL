import { useState } from 'react'
import { Link } from 'react-router-dom'
import IdeaCard from '../components/IdeaCard'
import useVote from '../hooks/useVote'
import * as ideas from '../services/ideaService'
import { Loading, Head, Empty } from '../../../components/common/ui'
import { useData } from '../../../services/hooks'

export default function MyIdeas() {
  const [page, setPage] = useState(1)
  const state = useData(() => ideas.list({ scope: 'mine', page }), [page])
  const vote = useVote(state.reload)
  return <>
    <Head title="My ideas" sub="Drafts and everything you have submitted"><Link className="btn primary" to="/submit">New idea</Link></Head>
    <Loading state={state}>{d => <>
      {d.items.length ? <div className="cards">{d.items.map(i => <IdeaCard key={i.id} idea={i} onVote={vote} />)}</div> : <Empty>You have no ideas yet. <Link to="/submit">Share your first one.</Link></Empty>}
      {d.pages > 1 && <div className="row">{Array.from({ length: d.pages }, (_, i) => <button key={i} className="btn" onClick={() => setPage(i + 1)}>{i + 1}</button>)}</div>}
    </>}</Loading>
  </>
}
