import { Link } from 'react-router-dom'
import SimpleForm from '../components/SimpleForm'
import * as innovation from '../services/innovationService'
import { Loading, Head, Empty } from '../../../components/common/ui'
import { useData } from '../../../services/hooks'

const EXPERIMENT = [['hypothesis', 'Hypothesis', 'area', null, true], ['successCriteria', 'Success criteria', 'area', null, true], ['prototypeUrl', 'Prototype link', 'url'],
  ['progress', 'Progress %', 'number'], ['findings', 'Findings', 'area'], ['result', 'Result', 'select', ['Pending', 'Scale', 'Pivot', 'Stop'].map(x => [x, x])]]

export default function Lab() {
  const state = useData(innovation.lab, ['lab'])
  return (
    <Loading state={state}>{d => <>
      <Head title="Innovation lab" sub="Test the riskiest assumption before building">
        {d.eligible.length > 0 && <SimpleForm title="New experiment" initial={{ progress: 0, result: 'Pending' }} onDone={state.reload} submit={innovation.saveExperiment}
          fields={[['ideaId', 'Idea in PoC', 'select', d.eligible.map(i => [i.id, i.title]), true], ...EXPERIMENT]} />}
      </Head>
      {d.items.length ? <div className="cards">{d.items.map(x => <article key={x.id} className="card">
        <div className="row between"><span className={`chip r-${x.result}`}>{x.result}</span><small className="muted">{x.progress}%</small></div>
        <Link to={`/ideas/${x.ideaId}`}><b>{x.ideaTitle}</b></Link><div className="bar"><i style={{ width: `${x.progress}%` }} /></div>
        <p><b>Hypothesis:</b> {x.hypothesis}</p><p><b>Success:</b> {x.successCriteria}</p>{x.findings && <p><b>Findings:</b> {x.findings}</p>}
        {/^https?:\/\//i.test(x.prototypeUrl || '') && <a href={x.prototypeUrl} target="_blank" rel="noreferrer">Open prototype</a>}
        {x.canEdit && <SimpleForm title="Update" initial={x} onDone={state.reload} submit={innovation.saveExperiment} fields={EXPERIMENT} />}
      </article>)}</div> : <Empty>No experiments yet. Move an approved idea to PoC to start one.</Empty>}
    </>}</Loading>
  )
}
