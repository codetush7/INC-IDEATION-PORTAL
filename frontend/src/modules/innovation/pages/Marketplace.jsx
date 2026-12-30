import { useState } from 'react'
import { useAuth } from '../../../context/AuthContext'
import SimpleForm from '../components/SimpleForm'
import * as innovation from '../services/innovationService'
import { Loading, Head, Empty } from '../../../components/common/ui'
import { useData, useAction } from '../../../services/hooks'

export default function Marketplace() {
  const [q, setQ] = useState('')
  const state = useData(() => innovation.assets(q), [q])
  const { user } = useAuth()
  const [run] = useAction()
  return <>
    <Head title="Innovation marketplace" sub="Reuse before you rebuild">
      <input type="search" aria-label="Search assets" placeholder="Search assets" value={q} onChange={e => setQ(e.target.value)} />
      <SimpleForm title="Share an asset" onDone={state.reload} submit={f => innovation.addAsset(f)}
        fields={[['name', 'Name', 'text', null, true], ['type', 'Type', 'select', ['Template', 'Code', 'Accelerator', 'Playbook', 'Prototype'].map(x => [x, x]), true], ['description', 'Description', 'area', null, true], ['url', 'Link', 'url'], ['tags', 'Tags']]} />
    </Head>
    <Loading state={state}>{d => d.items.length ? <div className="cards">{d.items.map(a => <article key={a.id} className="card">
      <div className="row between"><span className="chip">{a.type}</span><small className="muted">{a.reuses} reuse(s)</small></div>
      <h3>{a.name}</h3><p>{a.description}</p><small className="muted">By {a.owner} · {a.tags}</small>
      <div className="row">{/^https?:\/\//i.test(a.url || '') && <a className="btn" href={a.url} target="_blank" rel="noreferrer">Open</a>}
        {a.ownerId !== user.id && <button className="btn primary" disabled={a.reused} onClick={async () => { if (await run(() => innovation.reuseAsset(a.id), 'Thanks, the owner was told')) state.reload() }}>{a.reused ? 'Reused' : 'I reused this'}</button>}</div>
    </article>)}</div> : <Empty>No assets found.</Empty>}</Loading>
  </>
}
