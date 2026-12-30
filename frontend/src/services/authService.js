import api from './api'

export const login = (email, password) => api.post('/auth/login', { email, password })
export const me = () => api.get('/auth/me')
export const people = () => api.get('/auth/people')
export const updateProfile = body => api.put('/auth/profile', body)
export const changePassword = body => api.put('/auth/password', body)
export const createUser = body => api.post('/auth/users', body)
