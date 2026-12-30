import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import * as auth from '../services/authService'
import { token } from '../services/api'

const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }) {
  const [state, setState] = useState({ loading: !!token.get(), user: null })
  const reload = useCallback(async () => {
    try {
      const [user, people] = await Promise.all([auth.me(), auth.people()])
      setState({ loading: false, user: { ...user, people } })
    } catch { setState({ loading: false, user: null }) }
  }, [])
  const logout = useCallback(() => { token.set(null); setState({ loading: false, user: null }) }, [])
  const login = async (email, password) => { token.set((await auth.login(email, password)).token); await reload() }

  useEffect(() => { if (token.get()) reload() }, [reload])
  useEffect(() => { window.addEventListener('signed-out', logout); return () => window.removeEventListener('signed-out', logout) }, [logout])

  return <AuthContext.Provider value={{ ...state, login, logout, reload }}>{children}</AuthContext.Provider>
}
