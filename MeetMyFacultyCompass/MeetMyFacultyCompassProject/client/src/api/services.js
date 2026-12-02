// Team Integration File
// Small named API helpers make member-owned endpoints easy to demonstrate.
import api from './axiosClient.js';
export const progressTasksApi = { list: () => api.get('/progress-tasks'), create: (data) => api.post('/progress-tasks', data), update: (id, data) => api.patch(`/progress-tasks/${id}`, data) };
export const meetingApi = { list: () => api.get('/meetings'), create: (data) => api.post('/meetings', data) };
