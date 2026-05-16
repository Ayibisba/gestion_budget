import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL;
console.log("🌍 API URL:", API_BASE_URL);

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
});

// Intercepteur requête : ajout du token 
api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('token');
    /*console.log("🔑 Token pour", config.url, ":", token ? "OK" : "MANQUANT");
    
    if (config.url === '/ai/classify') {
    console.log("🤖 Header envoyé:", `Bearer ${token?.substring(0, 30)}...`);
    console.log("🤖 Body envoyé:", JSON.stringify(config.data));
  }*/
  
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Intercepteur pour gérer les erreurs 401/403
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error.response?.status;
    console.log("❌ Erreur API:", status, error.response?.data);
    
    if (status === 401 ) {
      await AsyncStorage.removeItem("token");
      await AsyncStorage.removeItem("userId");
    }
    return Promise.reject(error);
  }
);

// ========== AUTH ==========
export const login = async (email, password) => {
  const response = await api.post(`/auth/login`, { email, password });
  return response.data;
};

export const register = async (data) => {
  const response = await api.post(`/auth/register`, data);
  return response.data;
};


// ========== DASHBOARD ==========
export const getDashboard = async (userId) => {
  const response = await api.get(`/dashboard?userId=${userId}`);
  return response.data;
};



// ========== TRANSACTIONS ==========
export const getTransactions = async (userId) => {
  const response = await api.get(`/transactions?userId=${userId}`);
  return response.data;
};

// Récupérer les transactions entre deux dates
export const getTransactionsByPeriod = async (userId, startDate, endDate) => {
  const response = await api.get(
    `/transactions/period?userId=${userId}&startDate=${startDate}&endDate=${endDate}`
  );
  return response.data;
};

export const addTransaction = async (userId, data) => {
  const response = await api.post(`/transactions?userId=${userId}`, data);
  return response.data;
};

export const updateTransaction = async (id, userId, data) => {
  const response = await api.put(`/transactions/${id}?userId=${userId}`, data);
  return response.data;
};


export const deleteTransaction = async (id, userId) => {
  await api.delete(`/transactions/${id}?userId=${userId}`);
};



// ========== CATÉGORIES ==========
export const getCategories = async (userId) => {
  const response = await api.get(`/categories?userId=${userId}`);
  return response.data;
};

// CRÉER UNE CATÉGORIE PERSONNALISÉE 
export const createCategory = async (userId, categoryData) => {
  try {
    const response = await api.post(`/categories?userId=${userId}`, {
      name: categoryData.name,
      color: categoryData.color,
      icon: categoryData.emoji,
      type: "USER"
    });
    return response.data;
  } catch (error) {
    console.error("❌ Erreur createCategory:", error.response?.data || error.message);
    throw error;
  }
};

//Mettre à jour une catégorie 
export const updateCategory = async (id, userId, data) => {
  const response = await api.put(`/categories/${id}?userId=${userId}`, {
    name:  data.name,
    color: data.color,
    icon:  data.emoji,
  });
  return response.data;
};
 
//  Supprimer une catégorie 
export const deleteCategory = async (id, userId) => {
  await api.delete(`/categories/${id}?userId=${userId}`);
};



// ========== IA ==========
export const classifyLabel = async (label, userId) => {
  console.log(" Classification demandée:", label);
  try {
    const response = await api.post('/ai/classify', {
      label: label,
      userId: parseInt(userId),
    });
    return response.data;
  } catch (error) {
    console.error("❌ Erreur classification:", error.response?.status);
    return null;
  }
};



// ========== ÉPARGNE ==========
export const getSavingGoals = async (userId) => {
  const response = await api.get(`/savings/user/${userId}`);
  return response.data;
};

export const createSavingGoal = async (data) => {
  const response = await api.post('/savings', data);
  return response.data;
};

export const addDeposit = async (goalId, data) => {
  const response = await api.post(`/savings/${goalId}/deposit`, data);
  return response.data;
};




// ========== Mobile Money ==========
export const simulateTransfer = async (data) => {
  const params = new URLSearchParams({
    userId:      data.userId,
    operator:    data.operator,
    phoneNumber: data.phoneNumber,
    amount:      data.amount,
  });
  if (data.motif) params.append("motif", data.motif);

  const response = await api.post(
    `/simulation/transfer?${params.toString()}`
  );
  return response.data;
};

export default api;