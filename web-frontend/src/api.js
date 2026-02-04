import axios from 'axios';

const API_BASE =
  process.env.REACT_APP_API_BASE?.replace(/\/$/, '') ||
  'http://127.0.0.1:8000/api';

export function createClient(username, password) {
  const auth =
    username && password ? { username, password } : undefined;
  return axios.create({
    baseURL: API_BASE,
    auth,
  });
}

export default API_BASE;
