import { Outlet } from 'react-router-dom'
import Sidebar from '../common/Sidebar'
import Header from '../common/Header'

export default function MainLayout() {
  return (
    <div className="layout">
      <Sidebar />
      <div className="content"><Header /><main><Outlet /></main></div>
    </div>
  )
}
