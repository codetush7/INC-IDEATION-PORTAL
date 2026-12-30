import { useState } from 'react'
import { Field } from '../../../components/common/ui'
import { useAction } from '../../../services/hooks'

/** Small config-driven form used across this module. */
export default function SimpleForm({ title, fields, submit, onDone, initial = {} }) {
  const [f, setF] = useState(initial)
  const [open, setOpen] = useState(false)
  const [run, busy] = useAction()
  if (!open) return <button className="btn primary" onClick={() => { setF(initial); setOpen(true) }}>{title}</button>
  return (
    <form className="card full" onSubmit={async e => { e.preventDefault(); if (await run(() => submit(f), 'Saved')) { setOpen(false); onDone() } }}>
      <h2>{title}</h2>
      {fields.map(([key, label, type = 'text', options, required]) => <Field key={key} label={label + (required ? ' *' : '')}>
        {type === 'select' ? <select required={required} value={f[key] ?? ''} onChange={e => setF({ ...f, [key]: e.target.value })}><option value="">Choose…</option>{options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>
          : type === 'area' ? <textarea required={required} rows={3} value={f[key] ?? ''} onChange={e => setF({ ...f, [key]: e.target.value })} />
          : <input type={type} required={required} value={f[key] ?? ''} onChange={e => setF({ ...f, [key]: e.target.value })} />}
      </Field>)}
      <div className="row"><button className="btn primary" disabled={busy}>Save</button><button type="button" className="btn" onClick={() => setOpen(false)}>Cancel</button></div>
    </form>
  )
}
