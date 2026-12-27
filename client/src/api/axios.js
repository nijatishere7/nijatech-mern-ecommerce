// Packages
import axios from "axios";

// Redux
import { store } from "@/redux/store";

// API
import { API_URL } from "./config";
import { endSession, getToken } from "./session";

const API = axios.create({
  baseURL: API_URL,
});

API.interceptors.request.use((config) => {
  config.sentToken = getToken();
  if (config.sentToken) {
    config.headers.Authorization = `Bearer ${config.sentToken}`;
  }
  return config;
});

API.interceptors.response.use(undefined, (error) => {
  if (error.response?.status === 401) endSession(error.config.sentToken, store);
  return Promise.reject(error);
});

export default API;
