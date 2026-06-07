import api from './client'

export const tasksAPI = {
  getAll: (params) => api.get('/api/tasks', { params }),
  getStats: () => api.get('/api/tasks/stats'),
  create: (data) => api.post('/api/tasks', data),
  update: (id, data) => api.put(`/api/tasks/${id}`, data),
  updateStatus: (id, status) => api.patch(`/api/tasks/${id}/status`, { status }),
  delete: (id) => api.delete(`/api/tasks/${id}`),
}
