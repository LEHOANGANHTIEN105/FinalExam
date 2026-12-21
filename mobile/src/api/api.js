import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

const API_URL = 'https://fiber-prediction-showing-perth.trycloudflare.com/api';

const api = axios.create({
  baseURL: API_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync('job_connect_token');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default api;