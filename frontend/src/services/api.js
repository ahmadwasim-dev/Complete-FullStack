import axios from 'axios';

const API = axios.create({ baseURL: '/api' });

// Attach JWT token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('panchaat_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auth
export const registerUser  = (data) => API.post('/auth/register', data);
export const loginUser     = (data) => API.post('/auth/login', data);
export const getMe         = ()     => API.get('/auth/me');

// Announcements
export const getAnnouncements    = ()       => API.get('/announcements');
export const createAnnouncement  = (data)   => API.post('/announcements', data);
export const updateAnnouncement  = (id, d)  => API.put(`/announcements/${id}`, d);
export const deleteAnnouncement  = (id)     => API.delete(`/announcements/${id}`);

// Meetings
export const getMeetings   = ()       => API.get('/meetings');
export const createMeeting = (data)   => API.post('/meetings', data);
export const updateMeeting = (id, d)  => API.put(`/meetings/${id}`, d);
export const deleteMeeting = (id)     => API.delete(`/meetings/${id}`);

// Events
export const getEvents   = ()       => API.get('/events');
export const createEvent = (data)   => API.post('/events', data);
export const updateEvent = (id, d)  => API.put(`/events/${id}`, d);
export const deleteEvent = (id)     => API.delete(`/events/${id}`);

// Chat
export const getMessages   = ()     => API.get('/chat');
export const sendMessage   = (data) => API.post('/chat', data);

// Servants
export const getServants       = (params) => API.get('/servants', { params });
export const toggleAvailability = ()      => API.patch('/servants/availability');
export const setServantStatus  = (id, v)  => API.patch(`/servants/${id}/availability`, { isAvailable: v });

// Users
export const getAllUsers   = ()       => API.get('/users');
export const getProfile    = ()       => API.get('/users/profile');
export const updateProfile = (data)   => API.put('/users/profile', data);
export const toggleUserStatus = (id, v) => API.patch(`/users/${id}/status`, { isApproved: v });
export const deleteUser    = (id)     => API.delete(`/users/${id}`);

export default API;
