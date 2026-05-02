import api from './api';

export const issueService = {
  getAll: (params) => api.get('/issues', { params }),
  getById: (id) => api.get(`/issues/${id}`),
  create: (formData) =>
    api.post('/issues', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  update: (id, data) => api.patch(`/issues/${id}`, data),
  updateStatus: (id, data) => api.patch(`/issues/${id}/status`, data),
  delete: (id) => api.delete(`/issues/${id}`),
  getNearby: (params) => api.get('/issues/nearby', { params }),
  toggleUpvote: (id) => api.post(`/issues/${id}/upvote`),
};

export const commentService = {
  getByIssue: (issueId) => api.get(`/issues/${issueId}/comments`),
  add: (issueId, data) => api.post(`/issues/${issueId}/comments`, data),
  edit: (commentId, data) => api.patch(`/comments/${commentId}`, data),
  delete: (commentId) => api.delete(`/comments/${commentId}`),
};

export const analyticsService = {
  getSummary: () => api.get('/admin/analytics/summary'),
  getTrend: (params) => api.get('/admin/analytics/trend', { params }),
  getHeatmap: () => api.get('/admin/analytics/heatmap'),
  exportCSV: (params) =>
    api.get('/admin/analytics/export/csv', { params, responseType: 'blob' }),
};
