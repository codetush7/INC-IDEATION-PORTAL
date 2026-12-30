import { Link } from 'react-router-dom'
import { useAuth } from '../../../context/AuthContext'
import StatusBadge from '../../../components/common/StatusBadge'
import { Avatar } from '../../../components/common/ui'

export default function IdeaCard({ idea, onVote }) {
  const { user } = useAuth()
  return (
    <article className="card idea">
      <div className="row between"><StatusBadge status={idea.status} /><small className="muted">{idea.number}</small></div>
      <h3><Link to={idea.status === 'DRAFT' ? `/submit/${idea.id}` : `/ideas/${idea.id}`}>{idea.title}</Link></h3>
      <p className="muted clamp">{idea.problem}</p>
      <div className="row"><span className="chip">{idea.category}</span>{idea.ideaType && <span className="chip">{idea.ideaType}</span>}</div>
      <footer className="row between">
        <span className="row tight"><Avatar name={idea.author} /><small>{idea.author}</small></span>
        <span className="row tight">
          <button className={`vote ${idea.voted ? 'on' : ''}`} disabled={idea.authorId === user.id || !onVote || idea.status === 'DRAFT'} onClick={() => onVote?.(idea)} aria-pressed={idea.voted} aria-label="Vote">▲ {idea.votes}</button>
          <small className="muted">💬 {idea.comments}</small>
        </span>
      </footer>
    </article>
  )
}
