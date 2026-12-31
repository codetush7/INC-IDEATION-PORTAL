import { useState } from 'react'
import { useData } from '../../../services/hooks'
import * as ideas from '../services/ideaService'
import DashboardHeader from '../components/dashboard/DashboardHeader'
import KpiRow from '../components/dashboard/KpiRow'
import IdeaPipeline from '../components/dashboard/IdeaPipeline'
import RecentIdeas from '../components/dashboard/RecentIdeas'
import MyActions from '../components/dashboard/MyActions'
import OpenChallenges from '../components/dashboard/OpenChallenges'
import TopContributors from '../components/dashboard/TopContributors'

/** Composition only: each block loads and reports its own state. */
export default function Dashboard() {
  const home = useData(ideas.home, ['home'], 30000)
  const [stage, setStage] = useState('')
  return (
    <div className="dashboard stack">
      <DashboardHeader />
      <KpiRow state={home} />
      <IdeaPipeline state={home} selected={stage} onSelect={setStage} />
      <div className="split">
        <RecentIdeas status={stage} onClear={() => setStage('')} />
        <aside className="stack">
          <MyActions state={home} />
          <OpenChallenges />
          <TopContributors />
        </aside>
      </div>
    </div>
  )
}
