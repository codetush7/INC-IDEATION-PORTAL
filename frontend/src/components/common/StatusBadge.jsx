import { STATUS } from '../../services/format'

export default function StatusBadge({ status }) {
  return <span className={`badge s-${status}`}>{STATUS[status] || status}</span>
}
