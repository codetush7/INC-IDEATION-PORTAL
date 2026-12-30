export const TYPES = ['Quick win', 'Experiment / PoC', 'Strategic capability']
export const STAGES = ['SUBMITTED', 'COMMUNITY_FEEDBACK', 'EXPERT_REVIEW', 'APPROVED', 'POC', 'IMPLEMENTATION', 'VALUE_REALISED']
export const STATUS = {
  DRAFT: 'Draft', SUBMITTED: 'Submitted', COMMUNITY_FEEDBACK: 'Community feedback', EXPERT_REVIEW: 'Expert review',
  CHANGES_REQUESTED: 'Changes requested', APPROVED: 'Approved', POC: 'PoC', IMPLEMENTATION: 'Implementation',
  VALUE_REALISED: 'Value realised', REJECTED: 'Rejected', PARKED: 'Parked'
}

// Change the currency here if the organisation reports in another one.
const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', notation: 'compact', maximumFractionDigits: 1 })
export const inr = v => money.format(Number(v || 0))
export const num = v => new Intl.NumberFormat('en-IN').format(Number(v || 0))
export const date = v => v ? new Date(v).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'

export function saveFile(name, blob) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = name
  a.click()
  URL.revokeObjectURL(a.href)
}
export function downloadCsv(name, rows, columns) {
  // Prefix formula characters so spreadsheet apps treat user text as text.
  const cell = v => { let s = String(v ?? ''); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"` }
  const csv = [columns.map(c => cell(c[1])).join(','), ...rows.map(r => columns.map(c => cell(r[c[0]])).join(','))].join('\n')
  saveFile(name, new Blob(['\ufeff' + csv], { type: 'text/csv' }))
}
