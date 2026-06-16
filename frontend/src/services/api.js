import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('gb_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally
api.interceptors.response.use(
  (res) => res.data,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('gb_token');
      window.location.href = '/';
    }
    return Promise.reject(err.response?.data || { message: err.message });
  }
);

export const authAPI = {
  firebaseLogin: (idToken) => api.post('/auth/firebase', { idToken }),
  getMe:         ()        => api.get('/auth/me'),
  updateProfile: (data)    => api.patch('/auth/profile', data),
};

export const eventsAPI = {
  getAll:  (params)   => api.get('/events', { params }),
  getOne:  (id)       => api.get(`/events/${id}`),
  create:  (data)     => api.post('/events', data),
  update:  (id, data) => api.patch(`/events/${id}`, data),
  delete:  (id)       => api.delete(`/events/${id}`),
};

export const giftsAPI = {
  getAll:  (params)   => api.get('/gifts', { params }),
  create:  (data)     => api.post('/gifts', data),
  update:  (id, data) => api.patch(`/gifts/${id}`, data),
  delete:  (id)       => api.delete(`/gifts/${id}`),
};

export const guestsAPI = {
  getAll:  (params)   => api.get('/guests', { params }),
  getOne:  (id)       => api.get(`/guests/${id}`),
  create:  (data)     => api.post('/guests', data),
  update:  (id, data) => api.patch(`/guests/${id}`, data),
  delete:  (id)       => api.delete(`/guests/${id}`),
};

export const subscriptionsAPI = {
  get:         ()     => api.get('/subscriptions'),
  createOrder: ()     => api.post('/subscriptions/order'),
  verify:      (data) => api.post('/subscriptions/verify', data),
  cancel:      ()     => api.post('/subscriptions/cancel'),
};

export const familyAPI = {
  getAll:  ()          => api.get('/family'),
  invite:  (data)      => api.post('/family/invite', data),
  update:  (id, data)  => api.patch(`/family/${id}`, data),
  remove:  (id)        => api.delete(`/family/${id}`),
};

export const analyticsAPI = {
  get: (params) => api.get('/analytics', { params }),
};

export const aiAPI = {
  recommend: (data) => api.post('/ai/recommend', data),
};

export const adminAPI = {
  getStats:   ()          => api.get('/admin/stats'),
  getUsers:   (params)    => api.get('/admin/users', { params }),
  banUser:    (id)        => api.patch(`/admin/users/${id}/ban`),
  updatePlan: (id, plan)  => api.patch(`/admin/users/${id}/plan`, { plan }),
};

export default api;
