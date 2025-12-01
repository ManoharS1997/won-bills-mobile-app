import { baseUrl } from "@/constant";
import axios, { AxiosInstance, AxiosResponse, InternalAxiosRequestConfig } from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Create Axios instance
const axiosInstance: AxiosInstance = axios.create({
  baseURL: baseUrl,
  timeout: 20000,
});

// Add request interceptor for authentication token
axiosInstance.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    const token = await AsyncStorage.getItem("accessToken"); // ✅ Fetch token without Hooks
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Add response interceptor
axiosInstance.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error) => Promise.reject(error)
);

export default axiosInstance;
