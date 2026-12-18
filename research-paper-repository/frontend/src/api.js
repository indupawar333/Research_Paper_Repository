import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const errorText = (e) => e.response?.data?.message || 'Cannot reach the server. Is the backend running?';

export async function downloadPdf(paper) {
  const { data } = await api.get(`/papers/${paper._id}/pdf`, { responseType: 'blob' });
  const url = URL.createObjectURL(data);
  const link = Object.assign(document.createElement('a'), { href: url, download: `${paper.title.slice(0, 60)}.pdf` });
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const CATEGORIES = ['Artificial Intelligence', 'Data Science', 'Databases', 'Computer Networks', 'Software Engineering', 'Cyber Security', 'Other'];

export default api;
