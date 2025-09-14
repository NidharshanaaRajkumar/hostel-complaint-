import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth API
export const authAPI = {
  studentRegister: (userData: any) => api.post('/student/register', userData),
  studentLogin: (credentials: any) => api.post('/student/login', credentials),
  wardenLogin: (credentials: any) => api.post('/warden/login', credentials),
};

// Student API
export const studentAPI = {
  submitComplaint: (formData: FormData) => api.post('/complaints', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  submitLeave: (leaveData: any) => api.post('/leaves', leaveData),
  getComplaints: () => api.get('/student/complaints'),
  getLeaves: () => api.get('/student/leaves'),
};

// Warden API
export const wardenAPI = {
  getComplaints: () => api.get('/warden/complaints'),
  getLeaves: () => api.get('/warden/leaves'),
  updateComplaint: (id: string, updateData: any) => api.put(`/warden/complaints/${id}`, updateData),
  updateLeave: (id: string, updateData: any) => api.put(`/warden/leaves/${id}`, updateData),
};

export default api;