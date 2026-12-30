import { HashRouter } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { ToastProvider } from './context/ToastContext'
import AppRoutes from './routes/AppRoutes'

export default function App() {
  return <HashRouter><AuthProvider><ToastProvider><AppRoutes /></ToastProvider></AuthProvider></HashRouter>
}
