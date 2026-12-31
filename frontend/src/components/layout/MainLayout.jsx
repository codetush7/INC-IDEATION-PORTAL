import { Outlet } from 'react-router-dom'
import Sidebar from '../common/Sidebar'
import Header from '../common/Header'

export default function MainLayout() {
  return (
    <div className="layout">
      <a className="skip" href="#content" onClick={e => { e.preventDefault(); document.getElementById('content').focus() }}>Skip to content</a>
      <Sidebar />
      <div className="content"><Header /><main id="content" tabIndex={-1}><Outlet /></main></div>
    </div>
  )
}
