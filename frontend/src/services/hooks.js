import { useCallback, useEffect, useState } from 'react'
import { useToast } from '../context/ToastContext'

/** Loads data, reloads on demand and optionally polls. Pass load = null to skip. */
export function useData(load, deps = [], every) {
  const [state, setState] = useState({})
  const [tick, setTick] = useState(0)
  const key = JSON.stringify(deps)
  useEffect(() => {
    if (!load) return
    let live = true
    const run = () => load().then(data => live && setState({ key, data }), e => live && setState({ key, error: e.message }))
    run()
    const timer = every && setInterval(run, every)
    return () => { live = false; clearInterval(timer) }
  }, [key, tick, every])
  return { data: state.data, error: state.key === key ? state.error : null, reload: useCallback(() => setTick(t => t + 1), []) }
}

/** Runs a write action, shows the result and reports success. */
export function useAction() {
  const toast = useToast()
  const [busy, setBusy] = useState(false)
  const run = async (fn, message) => {
    setBusy(true)
    try { const r = await fn(); if (message) toast(message); return r ?? true }
    catch (e) { toast(e.message, true); return false }
    finally { setBusy(false) }
  }
  return [run, busy]
}
