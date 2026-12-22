import { api } from './api';

export const publicService = {
  async getProfile() {
    const { data } = await api.get('/profile');
    return data.data;
  },
  async getSettings() {
    const { data } = await api.get('/settings/public');
    return data.data;
  },
  async getProjects(params = {}) {
    const { data } = await api.get('/projects', { params });
    return data;
  },
  async getFeaturedProjects() {
    const { data } = await api.get('/projects/featured');
    return data.data;
  },
  async getProjectFilters() {
    const { data } = await api.get('/projects/filters');
    return data.data;
  },
  async getProjectBySlug(slug) {
    const { data } = await api.get(`/projects/${slug}`);
    return data.data;
  },
  async getSkills() {
    const { data } = await api.get('/skills');
    return data.data;
  },
  async getEducation() {
    const { data } = await api.get('/education');
    return data.data;
  },
  async getCertificates() {
    const { data } = await api.get('/certificates');
    return data.data;
  },
  async getAchievements() {
    const { data } = await api.get('/achievements');
    return data.data;
  },
  async getResume() {
    const { data } = await api.get('/resume');
    return data.data;
  },
  async submitContact(payload) {
    const { data } = await api.post('/contact', payload);
    return data;
  },
};
