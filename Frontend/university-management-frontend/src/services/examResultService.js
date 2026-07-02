import api from './api'

const resource = '/ExamResults'

export const examResultService = {
  getAll: () => api.get(resource).then((r) => r.data),
  getById: (id) => api.get(`${resource}/${id}`).then((r) => r.data),
  add: (data) => api.post(resource, data).then((r) => r.data),
  update: (id, data) => api.put(`${resource}/${id}`, data).then((r) => r.data),
  remove: (id) => api.delete(`${resource}/${id}`).then((r) => r.data),
}
