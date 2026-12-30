import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

const NAV = [
  ['Ideas', [['/', 'Home'], ['/submit', 'Submit idea'], ['/explore', 'Explore ideas'], ['/mine', 'My ideas']]],
  ['Workflow', [['/review', 'Review queue', 'REVIEWER'], ['/board', 'Implementation']]],
  ['Innovate', [['/challenges', 'Challenges'], ['/collaborate', 'Collaboration hub'], ['/lab', 'Innovation lab'], ['/marketplace', 'Marketplace']]],
  ['Impact', [['/value', 'Value tracker'], ['/leaderboard', 'Leaderboard']]]
]

export default function Sidebar() {
  const { user } = useAuth()
  const [menu, setMenu] = useState(false)
  return (
    <aside className={menu ? 'side open' : 'side'}>
      <div className="brand"><span className="mark">I</span><div><b>incture</b><small>Ideation &amp; Value</small></div>
        <button className="burger" onClick={() => setMenu(!menu)} aria-label="Menu">☰</button></div>
      <nav onClick={() => setMenu(false)}>
        {NAV.map(([group, links]) => <div key={group}><h4>{group}</h4>
          {links.filter(([, , role]) => !role || user.roles.includes(role) || user.roles.includes('ADMIN'))
            .map(([to, name]) => <NavLink key={to} to={to} end>{name}</NavLink>)}</div>)}
      </nav>
    </aside>
  )
}
