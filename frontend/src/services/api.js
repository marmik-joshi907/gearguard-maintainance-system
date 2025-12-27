import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Department API
export const departmentApi = {
  getAll: () => api.get('/departments'),
  getById: (id) => api.get(`/departments/${id}`),
  create: (data) => api.post('/departments', data),
  update: (id, data) => api.put(`/departments/${id}`, data),
  delete: (id) => api.delete(`/departments/${id}`),
};

// Employee API
export const employeeApi = {
  getAll: (params) => api.get('/employees', { params }),
  getById: (id) => api.get(`/employees/${id}`),
  create: (data) => api.post('/employees', data),
  update: (id, data) => api.put(`/employees/${id}`, data),
  delete: (id) => api.delete(`/employees/${id}`),
};

// Team API
export const teamApi = {
  getAll: (includeMembers = false) => api.get('/teams', { params: { include_members: includeMembers } }),
  getById: (id) => api.get(`/teams/${id}`),
  create: (data) => api.post('/teams', data),
  update: (id, data) => api.put(`/teams/${id}`, data),
  delete: (id) => api.delete(`/teams/${id}`),
  getMembers: (teamId) => api.get(`/teams/${teamId}/members`),
  addMember: (teamId, data) => api.post(`/teams/${teamId}/members`, data),
  removeMember: (teamId, memberId) => api.delete(`/teams/${teamId}/members/${memberId}`),
  setDefaultTechnician: (teamId, memberId) => api.post(`/teams/${teamId}/members/${memberId}/set-default`),
};

// Equipment API
export const equipmentApi = {
  getAll: (params) => api.get('/equipment', { params }),
  getById: (id, includeRequests = false) => api.get(`/equipment/${id}`, { params: { include_requests: includeRequests } }),
  create: (data) => api.post('/equipment', data),
  update: (id, data) => api.put(`/equipment/${id}`, data),
  delete: (id) => api.delete(`/equipment/${id}`),
  getRequests: (id) => api.get(`/equipment/${id}/requests`),
  getCategories: () => api.get('/equipment/categories'),
};

// Maintenance Request API
export const requestApi = {
  getAll: (params) => api.get('/requests', { params }),
  getKanban: () => api.get('/requests/kanban'),
  getCalendar: (start, end) => api.get('/requests/calendar', { params: { start, end } }),
  getById: (id, includeLogs = true) => api.get(`/requests/${id}`, { params: { include_logs: includeLogs } }),
  create: (data) => api.post('/requests', data),
  update: (id, data) => api.put(`/requests/${id}`, data),
  updateStage: (id, data) => api.put(`/requests/${id}/stage`, data),
  assign: (id, data) => api.put(`/requests/${id}/assign`, data),
  delete: (id) => api.delete(`/requests/${id}`),
  getLogs: (id) => api.get(`/requests/${id}/logs`),
  getStats: () => api.get('/requests/stats'),
};

export default api;
