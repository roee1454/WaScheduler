import axios from 'axios';
import { useApiStore } from '@/store/ApiStore';


const baseURL = "/api";

const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.response.use(
  (response) => {
    if (typeof response.data === 'string' && response.data.trim().startsWith('<')) {
      useApiStore.getState().setIsApiOffline(true);
      return Promise.reject(new Error("API is unreachable"));
    }
    useApiStore.getState().setIsApiOffline(false);
    return response;
  },
  (error) => {
    useApiStore.getState().setIsApiOffline(true);
    return Promise.reject(error);
  }
);

export default api;
