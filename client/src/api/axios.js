// Packages
import axios from "axios";

// Redux
import { store } from "@/redux/store";

// API
import { API_URL } from "./config";
import { endSession } from "./session";

const API = axios.create({
  baseURL: API_URL,
});

API.interceptors.response.use(undefined, async (error) => {
  if (error.response?.status === 401) await endSession(store);
  throw error;
});

export default API;
