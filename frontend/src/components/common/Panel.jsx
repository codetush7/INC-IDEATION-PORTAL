import DataState from './DataState'

/** A titled card whose body follows the state of one API request. */
export default function Panel({ title, actions, footer, children, ...stateProps }) {
  return (
    <section className="card" aria-label={title}>
      <div className="row between"><h2>{title}</h2>{actions}</div>
      <DataState {...stateProps}>{children}</DataState>
      {footer}
    </section>
  )
}
