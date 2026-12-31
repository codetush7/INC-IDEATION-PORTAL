import { RotateCw } from 'lucide-react'
import Button from './Button'

/** One place for loading, error, empty and success states of an API-backed block. */
export default function DataState({ state, isEmpty, empty = 'Nothing to show yet.', lines = 3, children }) {
  if (state.error) return (
    <div className="state-error" role="alert">
      <span>Could not load this: {state.error}</span>
      <Button onClick={state.reload}><RotateCw size={14} /> Try again</Button>
    </div>
  )
  if (!state.data) return <div className="skeleton" role="status" aria-label="Loading">{Array.from({ length: lines }, (_, i) => <i key={i} />)}</div>
  if (isEmpty?.(state.data)) return <p className="muted">{empty}</p>
  return children(state.data)
}
