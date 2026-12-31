import { Link } from 'react-router-dom'
import Panel from '../../../../components/common/Panel'
import { useAuth } from '../../../../context/AuthContext'

export default function MyActions({ state }) {
  const { user } = useAuth()
  const reviewer = user.roles.includes('REVIEWER') || user.roles.includes('ADMIN')
  return (
    <Panel title="My actions" state={state}>{({ actions }) => [
      reviewer && ['Ideas waiting for your evaluation', actions.reviews, '/review'],
      ['Ideas returned to you for changes', actions.changes, '/mine'],
      ['Drafts to finish', actions.drafts, '/mine']
    ].filter(Boolean).map(([label, count, to]) =>
      <Link key={label} className="action" to={to}><span>{label}</span><b className={count ? 'due' : 'muted'}>{count}</b></Link>)}</Panel>
  )
}
