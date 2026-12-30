import { useState } from 'react'
import { Link } from 'react-router-dom'
import Chart from '../components/Chart'
import * as analytics from '../services/analyticsService'
import { Loading, Head, Stat, Empty } from '../../../components/common/ui'
import { inr, num, downloadCsv } from '../../../services/format'
import { useData } from '../../../services/hooks'

export default function ValueTracker() {
  const [businessUnit, setBu] = useState('')
  const state = useData(() => analytics.dashboard(businessUnit), [businessUnit])
  return (
    <Loading state={state}>{d => <>
      <Head title="Value tracker" sub="Planned against realised impact. Totals include verified records only.">
        <select aria-label="Business unit" value={businessUnit} onChange={e => setBu(e.target.value)}><option value="">All business units</option>{d.businessUnits.map(b => <option key={b}>{b}</option>)}</select>
        <button className="btn" onClick={() => downloadCsv('value-register.csv', d.register, [['title', 'Idea'], ['owner', 'Owner'], ['period', 'Period'], ['plannedSavings', 'Planned savings'], ['actualSavings', 'Actual savings'], ['actualHours', 'Hours'], ['revenue', 'Revenue'], ['customers', 'Customers'], ['verified', 'Verified'], ['evidence', 'Evidence']])}>Export CSV</button>
      </Head>
      <div className="cards kpis">
        <Stat label="Realised savings" value={inr(d.totals.actualSavings)} note={`of ${inr(d.totals.plannedSavings)} planned`} />
        <Stat label="Hours automated" value={num(d.totals.actualHours)} note={`of ${num(d.totals.plannedHours)} planned`} />
        <Stat label="Revenue" value={inr(d.totals.revenue)} />
        <Stat label="Customer impact" value={num(d.totals.customers)} note="customer engagements reached" />
        <Stat label="Idea to value" value={d.cycleDays == null ? '—' : `${d.cycleDays} days`} note="median" />
        <Stat label="PoC success" value={d.successRate == null ? '—' : `${d.successRate}%`} note="of finished experiments" />
        <Stat label="Participation" value={d.participants} note={`people, ${d.ideas} ideas`} />
      </div>
      <div className="two">
        <section className="card"><h2>Planned vs realised savings</h2><Chart data={d.quarters} x="period" format={inr} bars={[['plannedSavings', 'Planned', '#b8c0d9'], ['actualSavings', 'Realised', '#0f766e']]} /></section>
        <section className="card"><h2>Hours automated</h2><Chart data={d.quarters} x="period" format={num} bars={[['actualHours', 'Hours', '#0f766e']]} /></section>
        <section className="card"><h2>Ideas by category</h2><Chart data={d.byCategory} sideways x="name" bars={[['count', 'Ideas', '#4f5d95']]} /></section>
        <section className="card"><h2>Ideas by stage</h2><Chart data={d.byStatus} sideways x="name" bars={[['count', 'Ideas', '#d97706']]} /></section>
      </div>
      <section className="card"><h2>Benefits register</h2>
        {d.register.length ? <div className="scroll"><table><thead><tr><th>Idea</th><th>Owner</th><th>Period</th><th>Planned</th><th>Actual</th><th>Status</th></tr></thead><tbody>
          {d.register.map(r => <tr key={r.id}><td><Link to={`/ideas/${r.ideaId}`}>{r.title}</Link></td><td>{r.owner}</td><td>{r.period}</td><td>{inr(r.plannedSavings)}</td><td>{inr(r.actualSavings)}</td><td>{r.verified ? 'Verified' : 'Awaiting verification'}</td></tr>)}
        </tbody></table></div> : <Empty>No value logged yet.</Empty>}</section>
    </>}</Loading>
  )
}
