import api from './client';
import type { User, LoginResponse } from '../types';

export const authApi = {
  login: (email: string, password: string): Promise<LoginResponse> =>
    api.post('/auth/login', { email, password }),

  getMe: (): Promise<User> => api.get('/auth/me'),
};
