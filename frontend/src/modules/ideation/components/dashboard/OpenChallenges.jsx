import { Link } from 'react-router-dom'
import Panel from '../../../../components/common/Panel'
import { useData } from '../../../../services/hooks'
import { date } from '../../../../services/format'
import * as innovation from '../../../innovation/services/innovationService'

export default function OpenChallenges() {
  const state = useData(innovation.challenges, ['challenges'])
  const open = d => d.items.filter(c => c.open)
  return (
    <Panel title="Open challenges" state={state} isEmpty={d => !open(d).length} empty="No challenges are open right now."
      footer={<Link to="/challenges">View all challenges</Link>}>
      {d => open(d).slice(0, 3).map(c => <Link key={c.id} to="/challenges" className="line">
        <b>{c.title}</b><small className="muted">{c.closesOn ? `Closes ${date(c.closesOn)}` : 'No closing date'} · {c.ideas} {c.ideas === 1 ? 'submission' : 'submissions'}</small>
      </Link>)}
    </Panel>
  )
}
