import axios from 'axios';

const BASE_URL = 'http://localhost:8000';

export const api = {
  getHistory: () => axios.get(`${BASE_URL}/api/history`),
  getStats: () => axios.get(`${BASE_URL}/api/stats`),
};
