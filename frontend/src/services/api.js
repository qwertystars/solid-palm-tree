import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Auth APIs
export const register = (data) => api.post('/auth/register', data);
export const login = (data) => api.post('/auth/login', data);
export const getProfile = () => api.get('/auth/profile');

// Company APIs
export const getCompanyProfile = () => api.get('/company/profile');
export const updateCompanyProfile = (data) => api.put('/company/profile', data);

// Job APIs
export const createJob = (data) => api.post('/job', data);
export const getJobs = () => api.get('/job');
export const getJobById = (id) => api.get(`/job/${id}`);
export const updateJob = (id, data) => api.put(`/job/${id}`, data);
export const deleteJob = (id) => api.delete(`/job/${id}`);

// Candidate APIs
export const uploadResumes = (jobId, files) => {
  const formData = new FormData();
  formData.append('jobId', jobId);
  for (let i = 0; i < files.length; i++) {
    formData.append('resumes', files[i]);
  }
  return api.post('/candidate/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
};
export const getCandidatesByJob = (jobId) => api.get(`/candidate/job/${jobId}`);
export const getCandidateById = (id) => api.get(`/candidate/${id}`);
export const updateCandidate = (id, data) => api.put(`/candidate/${id}`, data);
export const shortlistCandidates = (candidateIds) =>
  api.post('/candidate/shortlist', { candidateIds });

// Analysis APIs
export const analyzeCandidate = (candidateId) => api.post(`/analysis/candidate/${candidateId}`);
export const analyzeAllCandidates = (jobId) => api.post(`/analysis/job/${jobId}/analyze-all`);
export const getLeaderboard = (jobId) => api.get(`/analysis/job/${jobId}/leaderboard`);
export const performBackgroundCheck = (candidateId) =>
  api.post(`/analysis/background-check/${candidateId}`);

// Email APIs
export const sendShortlistEmails = (candidateIds, jobId) =>
  api.post('/email/shortlist', { candidateIds, jobId });
export const sendCustomEmail = (candidateId, subject, message) =>
  api.post('/email/custom', { candidateId, subject, message });

export default api;
