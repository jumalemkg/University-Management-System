import api from './api'

export const dashboardService = {
  getSummary: () => api.get('/Dashboard').then((r) => r.data),
}
