// src/service/auth.service.ts
import apiClient from './client';

export const authApi = {
  login: (data: {
    email: string;
    password: string;
    androidId: string;
    fingerprint: string;
  }) => apiClient.post('/auth/login', data),

  register: (data: {
    fullName: string;
    email: string;
    password: string;
    role?: string;
  }) => apiClient.post('/auth/register', data),

  registerDevice: (data: {
    androidId: string;
    deviceModel: string;
    osVersion: string;
    fingerprint: string;
  }) => apiClient.post('/device/register', data),

  refreshToken: (refreshToken: string) =>
    apiClient.post('/auth/refresh', { refreshToken }),
};

export default authApi;