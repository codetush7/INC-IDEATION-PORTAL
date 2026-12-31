import Panel from '../../../../components/common/Panel'
import { STAGES, STATUS } from '../../../../services/format'

export default function IdeaPipeline({ state, selected, onSelect }) {
  const toggle = status => onSelect(selected === status ? '' : status)
  return (
    <Panel title="Idea pipeline" state={state} actions={<small className="muted">Select a stage to filter the list below</small>}>{({ pipeline, offPipeline }) => {
      const count = status => pipeline.find(p => p.status === status)?.count || 0
      const others = offPipeline.filter(p => p.count)
      return <>
        <div className="stages">{STAGES.map(s => <button key={s} className={selected === s ? 'on' : ''} aria-pressed={selected === s} onClick={() => toggle(s)}>
          <b>{count(s)}</b><span>{STATUS[s]}</span></button>)}</div>
        {others.length > 0 && <div className="filters-inline"><small className="muted">Outside the pipeline:</small>
          {others.map(p => <button key={p.status} className="link" aria-pressed={selected === p.status} onClick={() => toggle(p.status)}>{STATUS[p.status]} ({p.count})</button>)}</div>}
      </>
    }}</Panel>
  )
}
