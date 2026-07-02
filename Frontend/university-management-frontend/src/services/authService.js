import api from './api'

export const authService = {
  login: (credentials) => api.post('/Auth/Login', credentials).then((r) => r.data),
  register: (data) => api.post('/Auth/Register', data).then((r) => r.data),
}
