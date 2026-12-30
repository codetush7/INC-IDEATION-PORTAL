import { useState } from 'react'
import { Link } from 'react-router-dom'
import * as reviews from '../services/reviewService'
import { Field } from '../../../components/common/ui'
import { STATUS } from '../../../services/format'

export default function DeliveryPanel({ idea, act }) {
  const [progress, setProgress] = useState(idea.progress || 0)
  const [health, setHealth] = useState(idea.health || 'On track')
  const [note, setNote] = useState('')
  if (!['APPROVED', 'POC', 'IMPLEMENTATION', 'VALUE_REALISED'].includes(idea.status)) return null
  const move = (to, message) => act(() => reviews.advance(idea.id, to, note), message)
  return (
    <section className="card">
      <h2>Delivery</h2>
      {idea.status !== 'APPROVED' && <><div className="bar"><i style={{ width: `${idea.status === 'VALUE_REALISED' ? 100 : idea.progress}%` }} /></div>
        <small className="muted">{STATUS[idea.status]}{idea.status === 'IMPLEMENTATION' && ` · ${idea.progress}% · ${idea.health}`}</small></>}
      {idea.status === 'APPROVED' && !idea.can.deliver && <p className="muted">Approved. Waiting for {idea.lead?.name || 'the lead'} to start the PoC.</p>}
      {idea.experiments.map(x => <p key={x.id}>PoC: {x.progress}% · result <b>{x.result}</b></p>)}
      {idea.can.deliver && <>
        {idea.status === 'APPROVED' && <><button className="btn primary" onClick={() => move('POC', 'Moved to PoC')}>Start PoC</button>
          {idea.ideaType === 'Quick win' && <button className="btn" onClick={() => move('IMPLEMENTATION', 'Implementation started')}>Skip PoC (quick win)</button>}</>}
        {idea.status === 'POC' && <><Link to="/lab">Record the experiment in the Innovation lab</Link><button className="btn primary" onClick={() => move('IMPLEMENTATION', 'Implementation started')}>Start implementation</button></>}
        {idea.status === 'IMPLEMENTATION' && <>
          <Field label={`Progress: ${progress}%`}><input type="range" min="0" max="100" step="5" value={progress} onChange={e => setProgress(+e.target.value)} /></Field>
          <Field label="Health"><select value={health} onChange={e => setHealth(e.target.value)}>{['On track', 'At risk', 'Blocked'].map(h => <option key={h}>{h}</option>)}</select></Field>
          <button className="btn" onClick={() => act(() => reviews.progress(idea.id, { progress, health, note }), 'Progress updated')}>Update progress</button>
          <button className="btn primary" onClick={() => move('VALUE_REALISED', 'Value realised!')}>Mark value realised</button></>}
        <Field label="Note"><input value={note} onChange={e => setNote(e.target.value)} placeholder="Needed when parking" /></Field>
        <button className="link danger" onClick={() => move('PARKED', 'Work parked')}>Park this work</button>
      </>}
    </section>
  )
}
