import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useToast } from '../../../context/ToastContext'
import Button from '../../../components/common/Button'
import Modal from '../../../components/common/Modal'
import StatusBadge from '../../../components/common/StatusBadge'
import * as ideas from '../services/ideaService'
import * as innovation from '../../innovation/services/innovationService'
import { Loading, Head, Field } from '../../../components/common/ui'
import { TYPES } from '../../../services/format'
import { useData, useAction } from '../../../services/hooks'

const STEPS = ['The idea', 'Value & impact', 'Effort & resources', 'Review & submit']
const REQUIRED = [['title', 'Idea title'], ['problem', 'Problem statement'], ['solution', 'Proposed solution'], ['benefits', 'Expected benefits']]

export default function SubmitIdea() {
  const { id } = useParams()
  const [query] = useSearchParams()
  const existing = useData(id ? () => ideas.detail(id) : null, [id])
  if (!id) return <Form key="new" initial={{ category: 'Automation', ideaType: TYPES[0], effort: 'M', benefitType: 'Cost savings', challengeId: query.get('challenge') || '' }} />
  return <Loading state={existing}>{idea => idea.can.edit ? <Form key={idea.id} initial={idea} /> : <p>This idea can no longer be edited. <Link to={`/ideas/${id}`}>Open it</Link></p>}</Loading>
}

function Form({ initial }) {
  const [f, setF] = useState(initial)
  const [step, setStep] = useState(0)
  const [files, setFiles] = useState([])
  const [similar, setSimilar] = useState([])
  const [run, busy] = useAction()
  const toast = useToast()
  const [confirmDelete, setConfirmDelete] = useState(false)
  const categories = useData(ideas.categories, ['categories']).data || []
  const go = useNavigate()
  const challenges = useData(innovation.challenges, ['challenges']).data?.items.filter(c => c.open) || []
  const bind = k => ({ value: f[k] ?? '', onChange: e => setF(x => ({ ...x, [k]: e.target.value })) })

  useEffect(() => {
    const timer = setTimeout(() => {
      const text = `${f.title || ''} ${f.problem || ''}`.slice(0, 600)
      ideas.similar(text).then(r => setSimilar(r.items.filter(i => i.id !== f.id)), () => {})
    }, 500)
    return () => clearTimeout(timer)
  }, [f.title, f.problem, f.id])

  const save = async submit => {
    if (submit) {
      const missing = REQUIRED.filter(([k]) => !String(f[k] || '').trim()).map(([, n]) => n)
      if (missing.length) return toast(`Please fill in: ${missing.join(', ')}`, true)
    }
    const ok = await run(async () => {
      // Save as draft first so attachments have an idea to belong to.
      let id = f.id
      if (!id || files.length || !submit) ({ id } = await ideas.save(id, f, false))
      setF(x => ({ ...x, id }))
      for (const file of files) await ideas.attach(id, file)
      setFiles([])
      if (submit) await ideas.save(id, f, true)
      return id
    }, submit ? 'Idea submitted' : 'Draft saved')
    if (ok && submit) go(`/ideas/${ok}`)
  }
  const remove = async () => { setConfirmDelete(false); if (await run(() => ideas.removeDraft(f.id), 'Draft deleted')) go('/mine') }
  const addFiles = list => {
    const all = [...list]
    if (all.some(x => x.size > 5 * 1024 * 1024)) toast('Each file must be 5 MB or smaller', true)
    setFiles(x => [...x, ...all.filter(y => y.size && y.size <= 5 * 1024 * 1024)])
  }

  return <>
    {confirmDelete && <Modal title="Delete this draft?" onClose={() => setConfirmDelete(false)}>
      <div className="row"><Button variant="danger" onClick={remove}>Delete</Button><Button onClick={() => setConfirmDelete(false)}>Keep it</Button></div>
    </Modal>}
    <Head title={f.id ? 'Edit your idea' : 'Submit a new idea'} sub="About five minutes. Save a draft at any time." />
    <ol className="steps">{STEPS.map((s, i) => <li key={s} className={i <= step ? 'on' : ''}><button type="button" onClick={() => setStep(i)}>{i + 1}. {s}</button></li>)}</ol>
    <div className="split">
      <form className="card" onSubmit={e => e.preventDefault()}>
        {step === 0 && <>
          <Field label="Idea title *"><input maxLength={150} placeholder="A short, clear name" {...bind('title')} /></Field>
          <Field label="Business problem *"><textarea rows={3} maxLength={5000} placeholder="What pain point or opportunity is this? Who is affected?" {...bind('problem')} /></Field>
          <Field label="Proposed solution *"><textarea rows={4} maxLength={5000} {...bind('solution')} /></Field>
          <div className="two">
            <Field label="Category *"><select {...bind('category')}>{categories.map(c => <option key={c}>{c}</option>)}</select></Field>
            <Field label="Idea type"><select {...bind('ideaType')}>{TYPES.map(c => <option key={c}>{c}</option>)}</select></Field>
            <Field label="Challenge"><select {...bind('challengeId')}><option value="">None</option>{challenges.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}</select></Field>
            <Field label="Business unit"><input maxLength={100} {...bind('businessUnit')} /></Field>
            <Field label="Customer (if any)"><input maxLength={100} {...bind('customer')} /></Field>
            <Field label="Tags" hint="Comma separated"><input maxLength={300} {...bind('tags')} /></Field>
          </div>
          <div className="drop" onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); addFiles(e.dataTransfer.files) }}>
            <label>Drop files here or choose them (max 5 MB each)<input type="file" multiple onChange={e => { addFiles(e.target.files); e.target.value = '' }} /></label>
            {f.attachments?.map(a => <small key={a.id}>Attached: {a.fileName}</small>)}
            {files.map((x, i) => <small key={i}>{x.name} <button type="button" className="link" onClick={() => setFiles(files.filter((_, j) => j !== i))}>remove</button></small>)}
          </div>
        </>}
        {step === 1 && <>
          <Field label="Expected benefits *"><textarea rows={3} maxLength={2000} placeholder="Who benefits, and how will we measure it?" {...bind('benefits')} /></Field>
          <div className="two">
            <Field label="Main benefit"><select {...bind('benefitType')}>{['Cost savings', 'Hours automated', 'Revenue / new offering', 'Quality & risk', 'Customer impact'].map(c => <option key={c}>{c}</option>)}</select></Field>
            <Field label="Estimated yearly value (₹)"><input type="number" min="0" {...bind('estimatedValue')} /></Field>
            <Field label="Estimated hours saved per year"><input type="number" min="0" {...bind('estimatedHours')} /></Field>
          </div>
        </>}
        {step === 2 && <>
          <Field label="Estimated effort"><select {...bind('effort')}><option value="S">Small: under 2 weeks</option><option value="M">Medium: 2 to 6 weeks</option><option value="L">Large: over 6 weeks</option></select></Field>
          <Field label="Skills needed"><input maxLength={300} {...bind('skillsNeeded')} /></Field>
          <Field label="Dependencies and risks"><textarea rows={3} maxLength={2000} {...bind('risks')} /></Field>
        </>}
        {step === 3 && <dl>{[...REQUIRED, ['category', 'Category'], ['ideaType', 'Type'], ['estimatedValue', 'Yearly value (₹)'], ['estimatedHours', 'Hours per year'], ['skillsNeeded', 'Skills'], ['risks', 'Risks']]
          .map(([k, n]) => <div key={k}><dt>{n}</dt><dd>{f[k] || <span className="muted">Not filled in</span>}</dd></div>)}</dl>}
        <div className="row between">
          <span className="row tight">
            <button type="button" className="btn" disabled={!step} onClick={() => setStep(step - 1)}>Back</button>
            {(!f.status || f.status === 'DRAFT') && <button type="button" className="btn" disabled={busy} onClick={() => save(false)}>Save draft</button>}
            {f.id && (!f.status || f.status === 'DRAFT') && <button type="button" className="link danger" onClick={() => setConfirmDelete(true)}>Delete draft</button>}
          </span>
          {step < 3 ? <button type="button" className="btn primary" onClick={() => setStep(step + 1)}>Next: {STEPS[step + 1]}</button>
            : <button type="button" className="btn primary" disabled={busy} onClick={() => save(true)}>{f.status === 'CHANGES_REQUESTED' ? 'Resubmit' : 'Submit idea'}</button>}
        </div>
      </form>
      <aside className="stack">
        <section className="card"><h2>Similar ideas</h2>
          {similar.length ? similar.map(s => <Link key={s.id} to={`/ideas/${s.id}`} className="line"><b>{s.title}</b><span className="row tight"><StatusBadge status={s.status} /><small className="muted">{s.match}% keyword match</small></span></Link>)
            : <p className="muted">Matches appear as you type, so you can join an existing idea.</p>}</section>
        <section className="card"><h2>What happens next</h2><ol><li>Colleagues vote and comment</li><li>Experts evaluate it</li><li>A sponsor, lead and team are assigned</li><li>It is proven, built and measured</li></ol></section>
      </aside>
    </div>
  </>
}
