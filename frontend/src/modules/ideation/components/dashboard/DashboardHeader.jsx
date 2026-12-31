import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Plus, Search } from 'lucide-react'

export default function DashboardHeader() {
  const [query, setQuery] = useState('')
  const navigate = useNavigate()
  const search = e => {
    e.preventDefault()
    navigate(query.trim() ? `/explore?q=${encodeURIComponent(query.trim())}` : '/explore')
  }
  return (
    <header className="head">
      <div><h1>Dashboard</h1><p className="muted">Ideas, experiments and value delivered across Incture</p></div>
      <form className="row" role="search" onSubmit={search}>
        <span className="search"><Search size={16} aria-hidden="true" />
          <input type="search" aria-label="Search ideas" placeholder="Search ideas, tags or people" value={query} onChange={e => setQuery(e.target.value)} /></span>
        <Link className="btn primary" to="/submit"><Plus size={16} aria-hidden="true" /> Submit idea</Link>
      </form>
    </header>
  )
}
