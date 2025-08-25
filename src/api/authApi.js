import axios from "axios";

const API_URL = "http://localhost:8080/api/auth"; // adjust backend URL

// Login function (already exists)
export const login = (credentials) => {
  return axios.post(`${API_URL}/login`, credentials);
};

// ✅ Add this register function
export const register = (userData) => {
  return axios.post(`${API_URL}/register`, userData);
};
