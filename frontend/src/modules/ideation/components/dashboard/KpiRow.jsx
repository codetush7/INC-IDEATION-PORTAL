import { Hammer, FlaskConical, IndianRupee, Lightbulb, SearchCheck } from 'lucide-react'
import DataState from '../../../../components/common/DataState'
import KpiCard from '../../../../components/common/KpiCard'
import { inr, num } from '../../../../services/format'

export default function KpiRow({ state }) {
  return (
    <DataState state={state} lines={2}>{({ kpis }) => (
      <div className="kpi-grid">
        <KpiCard label="Ideas submitted" value={num(kpis.submitted)} note="All stages, drafts excluded" icon={Lightbulb} />
        <KpiCard label="In review" value={num(kpis.inReview)} note="Awaiting a decision" icon={SearchCheck} />
        <KpiCard label="Experiments running" value={num(kpis.experiments)} note="Ideas in the PoC stage" icon={FlaskConical} />
        <KpiCard label="In implementation" value={num(kpis.implementation)} note="Being built and rolled out" icon={Hammer} />
        <KpiCard label="Value realised" value={inr(kpis.savings)} note={`Verified · ${num(kpis.hours)} hours automated`} icon={IndianRupee} />
      </div>
    )}</DataState>
  )
}
