import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { Bell, LogOut } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../services/hooks'
import { Avatar } from './ui'
import { notifications, markRead } from '../../modules/review/services/reviewService'

function Notifications() {
  const state = useData(notifications, ['notifications'], 15000)
  const [open, setOpen] = useState(false)
  const go = useNavigate()
  const toggle = async () => {
    setOpen(!open)
    if (!open && state.data?.unread) { await markRead().catch(() => {}); state.reload() }
  }
  return (
    <div className="bell">
      <button className="btn" onClick={toggle} aria-expanded={open}><Bell size={16} /> Notifications {state.data?.unread > 0 && <b className="count">{state.data.unread}</b>}</button>
      {open && <div className="menu">
        {state.data?.items.length ? state.data.items.map(n => <button key={n.id} onClick={() => { setOpen(false); go(n.link) }}>{n.message}<small className="muted">{new Date(n.createdAt).toLocaleString('en-GB')}</small></button>)
          : <p className="muted">Nothing yet.</p>}
      </div>}
    </div>
  )
}

export default function Header() {
  const { user, logout } = useAuth()
  return (
    <div className="topbar">
      <Notifications />
      <NavLink className="btn profile" to="/profile" aria-label={`Profile of ${user.name}`}><Avatar name={user.name} />{user.name}</NavLink>
      <button className="btn" onClick={logout}><LogOut size={16} /> Sign out</button>
    </div>
  )
}
