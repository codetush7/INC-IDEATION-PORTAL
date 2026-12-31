import { Link } from 'react-router-dom'
import Panel from '../../../../components/common/Panel'
import { useData } from '../../../../services/hooks'
import * as analytics from '../../../analytics/services/analyticsService'

export default function TopContributors() {
  const state = useData(analytics.leaderboard, ['leaderboard'])
  return (
    <Panel title="Top contributors" state={state} isEmpty={d => !d.items.length} empty="No points earned yet."
      footer={<Link to="/leaderboard">View leaderboard</Link>}>
      {d => <div>{d.items.slice(0, 5).map((u, i) =>
        <div key={u.id} className="action"><span><span className="rank">{i + 1}</span>{u.name}</span><b>{u.points} pts</b></div>)}</div>}
    </Panel>
  )
}
