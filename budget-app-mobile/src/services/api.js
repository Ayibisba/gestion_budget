import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';


const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL;
console.log("🌍 API URL:", API_BASE_URL);

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
});

// Ajouter le token JWT automatiquement
api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('token');
    console.log("Token Stocké: ", token)
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log("Header Auth", config.headers.Authorization)
    }
    return config;
  },
  (error) => Promise.reject(error)
);

//Intercepteur pour gerer les erreurs 401/403
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401 || error.response?.status === 403) {
      //Token invali ou expire
      await AsyncStorage.removeItem("token");
      await AsyncStorage.removeItem("userId");
      //Redirection vers login sera 
    }
    return Promise.reject(error);
  }
)

export const login = async (email, password) => {
  const response = await api.post(`/auth/login`, { email, password });
  return response.data;
};

export const register = async(data)=> {
  const response = await api.post(`/auth/register`, data);
  return response.data;
};

export const getDashboard = async (userId) => {
  console.log("📊 [API] getDashboard appelé avec userId:", userId);
  console.log("📊 [API] URL complète:", `${API_BASE_URL}/dashboard?userId=${userId}`);
  
  try {
    const response = await api.get(`/dashboard?userId=${userId}`);
    console.log("✅ [API] Dashboard reçu:", response.data);
    return response.data;
  } catch (error) {
    console.error("❌ [API] Erreur dashboard:", error.response?.status);
    console.error("❌ [API] Message:", error.response?.data);
    throw error;
  }
};

export const getTransactions = async (userId) => {
  const response = await api.get(`/transactions?userId=${userId}`);
  return response.data;
};

export const createTransaction = async (userId, data) => {
  const response = await api.post(
    `/transactions?userId=${userId}`,
    data
  );
  return response.data;
};


export default api;