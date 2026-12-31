import { Navigate, Route, Routes } from 'react-router-dom'
import ProtectedRoute from '../components/layout/ProtectedRoute'
import MainLayout from '../components/layout/MainLayout'
import Login from '../modules/ideation/pages/Login'
import Dashboard from '../modules/ideation/pages/Dashboard'
import Explore from '../modules/ideation/pages/Explore'
import MyIdeas from '../modules/ideation/pages/MyIdeas'
import Profile from '../modules/ideation/pages/Profile'
import SubmitIdea from '../modules/ideation/pages/SubmitIdea'
import IdeaDetail from '../modules/ideation/pages/IdeaDetail'
import ReviewQueue from '../modules/review/pages/ReviewQueue'
import Board from '../modules/review/pages/Board'
import Challenges from '../modules/innovation/pages/Challenges'
import Collaborate from '../modules/innovation/pages/Collaborate'
import Lab from '../modules/innovation/pages/Lab'
import Marketplace from '../modules/innovation/pages/Marketplace'
import ValueTracker from '../modules/analytics/pages/ValueTracker'
import Leaderboard from '../modules/analytics/pages/Leaderboard'

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/submit/:id?" element={<SubmitIdea />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/mine" element={<MyIdeas />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/ideas/:id" element={<IdeaDetail />} />
          <Route element={<ProtectedRoute role="REVIEWER" />}><Route path="/review" element={<ReviewQueue />} /></Route>
          <Route path="/board" element={<Board />} />
          <Route path="/challenges" element={<Challenges />} />
          <Route path="/collaborate" element={<Collaborate />} />
          <Route path="/lab" element={<Lab />} />
          <Route path="/marketplace" element={<Marketplace />} />
          <Route path="/value" element={<ValueTracker />} />
          <Route path="/leaderboard" element={<Leaderboard />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Route>
    </Routes>
  )
}
