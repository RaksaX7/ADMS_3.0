import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/admin_api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});


// Request interceptor for attaching JWT
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for handling 401s
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !error.config.url.includes('/login/')) {
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authApi = {
  login: async (username: string, password: string) => {
    const response = await apiClient.post('/login/', { username, password });
    const { access, refresh } = response.data;
    localStorage.setItem('access_token', access);
    localStorage.setItem('refresh_token', refresh);
    return response.data;
  },
  logout: () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    window.location.href = '/login';
  },
};

// ─── JWT Decode Utility ───────────────────────────────────────────
export interface AuthUser {
  user_id: number;
  username: string;
  is_staff: boolean;
  first_name: string;
  last_name: string;
  email: string;
}

export function getAuthUser(): AuthUser | null {
  const token = localStorage.getItem('access_token');
  if (!token) return null;
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return {
      user_id: payload.user_id ?? 0,
      username: payload.username ?? '',
      is_staff: payload.is_staff === true,
      first_name: payload.first_name ?? '',
      last_name: payload.last_name ?? '',
      email: payload.email ?? '',
    };
  } catch {
    return null;
  }
}

// Core APIs
export const employeesApi = {
  list: (params = '') => apiClient.get(`/employees/${params}`).then(res => res.data),
  get: (id: number) => apiClient.get(`/employees/${id}/`).then(res => res.data),
  stats: (params = '') => apiClient.get(`/employees/stats/${params}`).then(res => res.data),
  me: () => apiClient.get('/employees/me/').then(res => res.data),
  update: (id: number, data: any) => apiClient.patch(`/employees/${id}/`, data).then(res => res.data),
  delete: (id: number) => apiClient.delete(`/employees/${id}/`).then(res => res.data),
};

export const attendanceApi = {
  list: (params = '') => apiClient.get(`/attendance/${params}`).then(res => res.data),
  get: (id: number) => apiClient.get(`/attendance/${id}/`).then(res => res.data),
  summary: (params = '') => apiClient.get(`/attendance/summary/${params}`).then(res => res.data),
  monthlyTrend: () => apiClient.get('/attendance/monthly-trend/').then(res => res.data),
  lateByDept: () => apiClient.get('/attendance/late-by-dept/').then(res => res.data),
  update: (id: number, data: any) => apiClient.patch(`/attendance/${id}/`, data).then(res => res.data),
  delete: (id: number) => apiClient.delete(`/attendance/${id}/`).then(res => res.data),
};

export const leavesApi = {
  list: (params = '') => apiClient.get(`/leaves/${params}`).then(res => res.data),
  get: (id: number) => apiClient.get(`/leaves/${id}/`).then(res => res.data),
  approve: (id: number) => apiClient.post(`/leaves/${id}/approve/`).then(res => res.data),
  reject: (id: number) => apiClient.post(`/leaves/${id}/reject/`).then(res => res.data),
  distribution: () => apiClient.get('/leaves/distribution/').then(res => res.data),
  delete: (id: number) => apiClient.delete(`/leaves/${id}/`).then(res => res.data),
};

export const shiftsApi = {
  list: () => apiClient.get('/shifts/').then(res => res.data),
};

export const holidaysApi = {
  list: (params = '') => apiClient.get(`/holidays/${params}`).then(res => res.data),
  create: (data: any) => apiClient.post('/holidays/', data).then(res => res.data),
  update: (id: number, data: any) => apiClient.put(`/holidays/${id}/`, data).then(res => res.data),
  delete: (id: number) => apiClient.delete(`/holidays/${id}/`).then(res => res.data),
};

export const reportsApi = {
  summary: () => apiClient.get('/reports/summary/').then(res => res.data),
  deptPerformance: () => apiClient.get('/reports/dept-performance/').then(res => res.data),
};

export const auditLogsApi = {
  list: (params?: string) => apiClient.get(`/audit-logs/${params || ''}`).then(res => res.data),
};

export const settingsApi = {
  list: () => apiClient.get('/settings/').then(res => res.data),
  update: (data: any) => apiClient.post('/settings/', data).then(res => res.data),
};

export const notificationsApi = {
  list: () => apiClient.get('/notifications/').then(res => res.data),
  markAllRead: () => apiClient.post('/notifications/mark-all-read/').then(res => res.data),
};

export default apiClient;
