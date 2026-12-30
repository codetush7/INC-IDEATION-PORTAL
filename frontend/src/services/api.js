import axios from 'axios'

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' })
export const token = {
  get: () => { try { return sessionStorage.getItem('token') } catch { return null } },
  set: v => { try { v ? sessionStorage.setItem('token', v) : sessionStorage.removeItem('token') } catch { /* storage blocked */ } }
}
api.interceptors.request.use(config => {
  const t = token.get()
  if (t) config.headers.Authorization = `Bearer ${t}`
  return config
})
// Every response is { success, message, data }: callers receive data.
api.interceptors.response.use(res => res.config.responseType === 'blob' ? res.data : res.data.data, error => {
  if (error.response?.status === 401 && !error.config.url.endsWith('/login')) window.dispatchEvent(new Event('signed-out'))
  return Promise.reject(new Error(error.response?.data?.message || 'Cannot reach the server'))
})
export default api
