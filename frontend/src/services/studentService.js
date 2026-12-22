import { apiRequest } from './api';

export const studentService = {
  getAll: ({ page = 1, limit = 10, search = '', status = '', signal } = {}) => {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
    });
    if (search) params.set('search', search);
    if (status) params.set('status', status);

    return apiRequest(`/students?${params.toString()}`, {
      method: 'GET',
      signal,
    });
  },

  getById: (id, { signal } = {}) =>
    apiRequest(`/students/${id}`, {
      method: 'GET',
      signal,
    }),

  create: (studentData) =>
    apiRequest('/students', {
      method: 'POST',
      body: studentData,
    }),

  update: (id, studentData) =>
    apiRequest(`/students/${id}`, {
      method: 'PUT',
      body: studentData,
    }),

  patch: (id, partialData) =>
    apiRequest(`/students/${id}`, {
      method: 'PATCH',
      body: partialData,
    }),

  remove: (id) =>
    apiRequest(`/students/${id}`, {
      method: 'DELETE',
    }),

  getDashboardStats: ({ signal } = {}) =>
    apiRequest('/dashboard/stats', {
      method: 'GET',
      signal,
    }),

  getHealth: ({ signal } = {}) =>
    apiRequest('/health', {
      method: 'GET',
      signal,
    }),
};
