export default function KpiCard({ label, value, note, icon: Icon }) {
  return (
    <div className="card kpi">
      <span className="kpi-label">{label}<Icon size={18} aria-hidden="true" /></span>
      <b>{value}</b>
      <small className="muted">{note}</small>
    </div>
  )
}
