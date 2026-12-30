import api from '../../../services/api'

export const dashboard = businessUnit => api.get('/analytics/dashboard', { params: { businessUnit } })
export const leaderboard = () => api.get('/analytics/leaderboard')
export const logBenefit = body => api.post('/analytics/benefits', body)
export const verify = id => api.post(`/analytics/benefits/${id}/verify`)
export const sendKudos = body => api.post('/analytics/kudos', body)
