import { BarChart3, ClipboardCheck, Compass, FlaskConical, KanbanSquare, LayoutDashboard, Lightbulb, Package, PlusCircle, Target, Trophy, Users } from 'lucide-react'

export const NAV = [
  ['Ideas', [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/submit', label: 'Submit idea', icon: PlusCircle },
    { to: '/explore', label: 'Explore ideas', icon: Compass },
    { to: '/mine', label: 'My ideas', icon: Lightbulb }
  ]],
  ['Workflow', [
    { to: '/review', label: 'Review queue', icon: ClipboardCheck, role: 'REVIEWER' },
    { to: '/board', label: 'Implementation', icon: KanbanSquare }
  ]],
  ['Innovate', [
    { to: '/challenges', label: 'Challenges', icon: Target },
    { to: '/collaborate', label: 'Collaboration hub', icon: Users },
    { to: '/lab', label: 'Innovation lab', icon: FlaskConical },
    { to: '/marketplace', label: 'Marketplace', icon: Package }
  ]],
  ['Impact', [
    { to: '/value', label: 'Value tracker', icon: BarChart3 },
    { to: '/leaderboard', label: 'Leaderboard', icon: Trophy }
  ]]
]
