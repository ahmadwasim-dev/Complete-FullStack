import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

// Change this to your backend IP when testing on a real device
// e.g. 'http://192.168.1.100:5000/api'
const BASE_URL = 'http://localhost:5000/api';

const API = axios.create({ baseURL: BASE_URL });

API.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync('panchaat_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const saveToken  = (t) => SecureStore.setItemAsync('panchaat_token', t);
export const clearToken = ()  => SecureStore.deleteItemAsync('panchaat_token');
export const getToken   = ()  => SecureStore.getItemAsync('panchaat_token');

// Auth
export const apiLogin    = (data) => API.post('/auth/login', data);
export const apiRegister = (data) => API.post('/auth/register', data);
export const apiGetMe    = ()     => API.get('/auth/me');

// Data
export const apiGetAnnouncements = ()       => API.get('/announcements');
export const apiGetMeetings      = ()       => API.get('/meetings');
export const apiGetEvents        = ()       => API.get('/events');
export const apiGetMessages      = ()       => API.get('/chat');
export const apiSendMessage      = (data)   => API.post('/chat', data);
export const apiGetServants      = (params) => API.get('/servants', { params });
export const apiToggleAvail      = ()       => API.patch('/servants/availability');
export const apiGetProfile       = ()       => API.get('/users/profile');
export const apiUpdateProfile    = (data)   => API.put('/users/profile', data);
export const apiGetAllUsers      = ()       => API.get('/users');
export const apiToggleUserStatus = (id, v)  => API.patch(`/users/${id}/status`, { isApproved: v });
export const apiDeleteUser       = (id)     => API.delete(`/users/${id}`);
export const apiCreateAnnouncement = (d)    => API.post('/announcements', d);
export const apiCreateMeeting    = (d)      => API.post('/meetings', d);
export const apiCreateEvent      = (d)      => API.post('/events', d);

export default API;
