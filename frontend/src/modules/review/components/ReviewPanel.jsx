import { useState } from 'react'
import { useAuth } from '../../../context/AuthContext'
import * as reviews from '../services/reviewService'
import { Field } from '../../../components/common/ui'

const CRITERIA = [['businessValue', 'Business value', 25], ['customerImpact', 'Customer impact', 20], ['feasibility', 'Technical feasibility', 20],
  ['alignment', 'Strategic alignment', 15], ['effort', 'Low effort and cost', 10], ['scalability', 'Reuse and scale', 10]]

const People = ({ label, value, onChange, people, exclude }) => (
  <Field label={label}><select value={value} onChange={e => onChange(e.target.value)}><option value="">Choose…</option>
    {people.filter(p => p.id !== exclude).map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></Field>
)

export default function ReviewPanel({ idea, act }) {
  const { user } = useAuth()
  const mine = idea.reviews.find(r => r.reviewerId === user.id)
  const [scores, setScores] = useState(() => mine ? Object.fromEntries(CRITERIA.map(([k]) => [k, mine.ratings[k]])) : {})
  const [note, setNote] = useState(mine?.note || '')
  const [reviewer, setReviewer] = useState('')
  const [d, setD] = useState({ note: '', sponsor: '', lead: '', team: [], startDate: '', targetDate: '' })
  const set = (k, v) => setD(x => ({ ...x, [k]: v }))
  const decide = decision => act(() => reviews.decide(idea.id, { decision, ...d }), 'Decision recorded')
  const { can } = idea
  if (!can.assign && !can.decide && !can.reopen && !idea.reviews.length) return null
  const complete = CRITERIA.every(([k]) => scores[k])

  return (
    <section className="card review">
      <h2>Expert review</h2>
      {idea.reviews.length > 0 && <div className="scroll"><table><thead><tr><th>Reviewer</th><th>Score</th><th>Note</th></tr></thead><tbody>
        {idea.reviews.map(r => <tr key={r.reviewerId}><td>{r.reviewer.name}</td><td><b>{r.score}</b>/100</td><td>{r.note || '—'}</td></tr>)}</tbody></table></div>}
      {can.assign && <div className="row end">
        <People label="Assign a reviewer" value={reviewer} onChange={setReviewer} people={user.people.filter(p => p.roles.includes('REVIEWER') || p.roles.includes('ADMIN'))} exclude={idea.author.id} />
        <button className="btn" disabled={!reviewer} onClick={async () => { if (await act(() => reviews.assign(idea.id, reviewer), 'Reviewer assigned')) setReviewer('') }}>Assign</button>
      </div>}
      {can.score && <>
        <h3>Your scorecard</h3>
        {CRITERIA.map(([k, label, w]) => <div key={k} className="row between"><span>{label} <small className="muted">{w}%</small></span>
          <span className="dots" role="group" aria-label={label}>{[1, 2, 3, 4, 5].map(v => <button key={v} className={scores[k] === v ? 'on' : ''} aria-pressed={scores[k] === v} onClick={() => setScores({ ...scores, [k]: v })}>{v}</button>)}</span></div>)}
        <textarea rows={2} aria-label="Evaluation note" placeholder="Evaluation note" value={note} onChange={e => setNote(e.target.value)} />
        <button className="btn primary" disabled={!complete} onClick={() => act(() => reviews.score(idea.id, scores, note), 'Evaluation saved')}>Save evaluation</button>
      </>}
      {can.decide && <>
        <h3>Decision</h3>
        <div className="two">
          <People label="Sponsor" value={d.sponsor} onChange={v => set('sponsor', v)} people={user.people} />
          <People label="Idea lead" value={d.lead} onChange={v => set('lead', v)} people={user.people} />
          <Field label="Start date"><input type="date" value={d.startDate} onChange={e => set('startDate', e.target.value)} /></Field>
          <Field label="Target date"><input type="date" value={d.targetDate} onChange={e => set('targetDate', e.target.value)} /></Field>
        </div>
        <Field label="Team members" hint="Ctrl or Cmd click to pick several"><select multiple value={d.team} onChange={e => set('team', [...e.target.selectedOptions].map(o => o.value))}>{user.people.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></Field>
        <Field label="Comment to submitter" hint="Required unless approving"><textarea rows={2} value={d.note} onChange={e => set('note', e.target.value)} /></Field>
        <div className="row"><button className="btn primary" onClick={() => decide('approve')}>Approve and assign</button><button className="btn" onClick={() => decide('changes')}>Request changes</button>
          <button className="btn" onClick={() => decide('park')}>Park</button><button className="btn danger" onClick={() => decide('reject')}>Reject</button></div>
      </>}
      {can.reopen && <button className="btn" onClick={() => decide('reopen')}>Reopen parked idea</button>}
    </section>
  )
}
