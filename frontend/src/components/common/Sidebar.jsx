import { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { NAV } from './navigation'
import { Menu, X } from 'lucide-react'
import logo from '../../assets/logos/incture.png'

export default function Sidebar() {
  const { user } = useAuth()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const allowed = role => !role || user.roles.includes(role) || user.roles.includes('ADMIN')

  useEffect(() => setOpen(false), [pathname])
  return (
    <aside className={open ? 'side open' : 'side'} onKeyDown={e => e.key === 'Escape' && setOpen(false)}>
      <div className="brand">
        <div><img src={logo} alt="Incture" /><small>Ideation &amp; Value Portal</small></div>
        <button className="burger" onClick={() => setOpen(!open)} aria-label="Menu" aria-expanded={open}>{open ? <X /> : <Menu />}</button>
      </div>
      <nav aria-label="Main">
        {NAV.map(([group, links]) => <div key={group}><h4>{group}</h4>
          {links.filter(link => allowed(link.role)).map(({ to, label, icon: Icon }) =>
            <NavLink key={to} to={to} end={to === '/'}><Icon size={17} aria-hidden="true" />{label}</NavLink>)}</div>)}
      </nav>
    </aside>
  )
}
