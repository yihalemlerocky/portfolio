import { api } from './api';

function createEntityApi(endpoint) {
  return {
    async list(params = {}) {
      const { data } = await api.get(`/admin/${endpoint}`, { params });
      return data.data;
    },
    async create(payload) {
      const { data } = await api.post(`/admin/${endpoint}`, payload);
      return data.data;
    },
    async update(id, payload) {
      const { data } = await api.patch(`/admin/${endpoint}/${id}`, payload);
      return data.data;
    },
    async remove(id) {
      const { data } = await api.delete(`/admin/${endpoint}/${id}`);
      return data;
    },
  };
}

export const adminService = {
  async getDashboard() {
    const { data } = await api.get('/admin/dashboard');
    return data.data;
  },
  async getProfile() {
    const { data } = await api.get('/admin/profile');
    return data.data;
  },
  async updateProfile(payload) {
    const { data } = await api.put('/admin/profile', payload);
    return data.data;
  },
  async getSettings() {
    const { data } = await api.get('/admin/settings');
    return data.data;
  },
  async updateSettings(payload) {
    const { data } = await api.put('/admin/settings', payload);
    return data.data;
  },
  projects: {
    async list(params = {}) {
      const { data } = await api.get('/admin/projects', { params });
      return data;
    },
    async getById(id) {
      const { data } = await api.get(`/admin/projects/${id}`);
      return data.data;
    },
    async create(payload) {
      const { data } = await api.post('/admin/projects', payload);
      return data.data;
    },
    async update(id, payload) {
      const { data } = await api.patch(`/admin/projects/${id}`, payload);
      return data.data;
    },
    async updateStatus(id, publicationStatus) {
      const { data } = await api.patch(`/admin/projects/${id}/status`, { publicationStatus });
      return data.data;
    },
    async duplicate(id) {
      const { data } = await api.post(`/admin/projects/${id}/duplicate`);
      return data.data;
    },
    async remove(id) {
      const { data } = await api.delete(`/admin/projects/${id}`);
      return data;
    },
  },
  categories: createEntityApi('categories'),
  technologies: createEntityApi('technologies'),
  skillCategories: createEntityApi('skill-categories'),
  skills: createEntityApi('skills'),
  experience: createEntityApi('experience'),
  education: createEntityApi('education'),
  certificates: createEntityApi('certificates'),
  achievements: createEntityApi('achievements'),
  resume: {
    async get() {
      const { data } = await api.get('/admin/resume');
      return data.data;
    },
    async upload(formData, onProgress) {
      const { data } = await api.post('/admin/resume', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (e) => {
          if (onProgress && e.total) {
            onProgress(Math.round((e.loaded * 100) / e.total));
          }
        },
      });
      return data.data;
    },
    async update(payload) {
      const { data } = await api.patch('/admin/resume', payload);
      return data.data;
    },
    async remove() {
      const { data } = await api.delete('/admin/resume');
      return data;
    },
  },
  media: {
    async list(params = {}) {
      const { data } = await api.get('/admin/media', { params });
      return data.data;
    },
    async upload(files, { allowDocuments = false, alt = '', onProgress } = {}) {
      const formData = new FormData();
      Array.from(files).forEach((file) => formData.append('files', file));
      if (alt) formData.append('alt', alt);
      const { data } = await api.post(
        `/admin/media?allowDocuments=${allowDocuments}`,
        formData,
        {
          headers: { 'Content-Type': 'multipart/form-data' },
          onUploadProgress: (e) => {
            if (onProgress && e.total) {
              onProgress(Math.round((e.loaded * 100) / e.total));
            }
          },
        }
      );
      return data.data;
    },
    async remove(id) {
      const { data } = await api.delete(`/admin/media/${id}`);
      return data;
    },
  },
  messages: {
    async list(params = {}) {
      const { data } = await api.get('/admin/messages', { params });
      return data;
    },
    async getById(id) {
      const { data } = await api.get(`/admin/messages/${id}`);
      return data.data;
    },
    async updateStatus(id, status) {
      const { data } = await api.patch(`/admin/messages/${id}/status`, { status });
      return data.data;
    },
    async remove(id) {
      const { data } = await api.delete(`/admin/messages/${id}`);
      return data;
    },
  },
};
