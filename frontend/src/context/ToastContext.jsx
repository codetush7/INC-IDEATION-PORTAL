import { createContext, useCallback, useContext, useState } from 'react'

const ToastContext = createContext(() => {})
export const useToast = () => useContext(ToastContext)

export function ToastProvider({ children }) {
  const [note, setNote] = useState(null)
  const toast = useCallback((text, bad) => {
    const id = Date.now()
    setNote({ text, bad, id })
    setTimeout(() => setNote(n => n?.id === id ? null : n), 3500)
  }, [])
  return <ToastContext.Provider value={toast}>{children}
    {note && <div role="status" className={note.bad ? 'toast bad' : 'toast'}>{note.text}</div>}</ToastContext.Provider>
}
