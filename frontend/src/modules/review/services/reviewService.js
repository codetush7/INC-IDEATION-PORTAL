import api from '../../../services/api'

export const queue = tab => api.get('/reviews/queue', { params: { tab } })
export const board = () => api.get('/reviews/board')
export const notifications = () => api.get('/reviews/notifications')
export const markRead = () => api.post('/reviews/notifications/read')
export const assign = (id, reviewer) => api.post(`/reviews/${id}/reviewers`, { reviewer })
export const score = (id, scores, note) => api.post(`/reviews/${id}/scores`, { scores, note })
export const decide = (id, body) => api.post(`/reviews/${id}/decision`, body)
export const advance = (id, to, note) => api.post(`/reviews/${id}/advance`, { to, note })
export const progress = (id, body) => api.put(`/reviews/${id}/progress`, body)
