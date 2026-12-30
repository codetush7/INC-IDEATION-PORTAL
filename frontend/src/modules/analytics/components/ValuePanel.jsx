import { useState } from 'react'
import * as analytics from '../services/analyticsService'
import { Field } from '../../../components/common/ui'
import { inr, num } from '../../../services/format'

const fyNow = () => { const d = new Date(), m = d.getMonth(); return `FY${String(d.getFullYear() + (m >= 3 ? 1 : 0)).slice(2)}-Q${Math.floor(((m + 9) % 12) / 3) + 1}` } // April–March year

export default function ValuePanel({ idea, act }) {
  const empty = { period: fyNow(), plannedSavings: '', actualSavings: '', plannedHours: '', actualHours: '', revenue: '', customers: '', customerImpact: '', evidence: '' }
  const [f, setF] = useState(empty)
  const [open, setOpen] = useState(false)
  if (!idea.values.length && !idea.can.logValue) return null
  return (
    <section className="card"><h2>Measured value</h2>
      {idea.values.map(v => <div key={v.id} className="line"><b>{v.period}: {inr(v.actualSavings)} saved of {inr(v.plannedSavings)} planned</b>
        <small className="muted">{num(v.actualHours)} hours · {inr(v.revenue)} revenue · {v.customers} customer(s) · {v.evidence}</small>
        {v.verifiedBy ? <span className="chip r-Scale">Verified by {v.verifiedBy.name}</span>
          : idea.can.verifyValue ? <button className="btn" onClick={() => act(() => analytics.verify(v.id), 'Verified')}>Verify</button> : <span className="chip">Awaiting verification</span>}</div>)}
      {idea.can.logValue && (open ? <form className="stack" onSubmit={async e => { e.preventDefault(); if (await act(() => analytics.logBenefit({ ...f, ideaId: idea.id }), 'Value logged')) { setOpen(false); setF(empty) } }}>
        <Field label="Period" hint="Financial year April to March, e.g. FY27-Q1"><input required pattern="FY\d{2}-Q[1-4]" value={f.period} onChange={e => setF({ ...f, period: e.target.value })} /></Field>
        <div className="two">{[['plannedSavings', 'Planned savings ₹'], ['actualSavings', 'Realised savings ₹'], ['plannedHours', 'Planned hours'], ['actualHours', 'Hours automated'], ['revenue', 'Revenue ₹'], ['customers', 'Customers impacted']]
          .map(([k, n]) => <Field key={k} label={n}><input type="number" min="0" value={f[k]} onChange={e => setF({ ...f, [k]: e.target.value })} /></Field>)}</div>
        <Field label="Customer impact"><input maxLength={500} value={f.customerImpact} onChange={e => setF({ ...f, customerImpact: e.target.value })} /></Field>
        <Field label="Evidence *"><textarea required maxLength={1000} value={f.evidence} onChange={e => setF({ ...f, evidence: e.target.value })} /></Field>
        <button className="btn primary">Save</button></form> : <button className="btn" onClick={() => setOpen(true)}>Log realised value</button>)}
    </section>
  )
}
