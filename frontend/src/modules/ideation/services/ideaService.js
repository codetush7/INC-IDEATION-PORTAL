import api from '../../../services/api'

export const home = () => api.get('/ideas/home')
export const list = params => api.get('/ideas', { params })
export const detail = id => api.get(`/ideas/${id}`)
export const similar = text => api.get('/ideas/similar', { params: { text } })
export const categories = () => api.get('/ideas/categories')
export const save = (id, idea, submit) => id ? api.put(`/ideas/${id}`, { ...idea, submit }) : api.post('/ideas', { ...idea, submit })
export const removeDraft = id => api.delete(`/ideas/${id}`)
export const vote = id => api.post(`/ideas/${id}/vote`)
export const follow = id => api.post(`/ideas/${id}/follow`)
export const comment = (id, text) => api.post(`/ideas/${id}/comments`, { text })
export const attach = (id, file) => { const form = new FormData(); form.append('file', file); return api.post(`/ideas/${id}/attachments`, form) }
export const download = fileId => api.get(`/ideas/attachments/${fileId}`, { responseType: 'blob' })
