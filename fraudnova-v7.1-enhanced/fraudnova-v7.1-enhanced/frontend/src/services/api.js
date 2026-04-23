import axios from 'axios'

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8100'

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Add token to requests
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export const authService = {
  login: (vpa, pin) => apiClient.post('/auth/login', { vpa, pin }),
  signup: (vpa, pin, name, phone) => apiClient.post('/auth/signup', { vpa, pin, name, phone }),
  verify2FA: (vpa, otp) => apiClient.post('/auth/2fa/verify', { vpa, otp }),
}

export const transactionService = {
  sendMoney: (receiver_vpa, amount, notes) => 
    apiClient.post('/api/v1/transaction/initiate', {
      receiver_vpa,
      amount,
      notes,
      idempotency_key: Date.now().toString(),
    }),
  getBalance: (vpa) => apiClient.get(`/api/v1/balance/${vpa}`),
  getHistory: (vpa, limit = 10) => apiClient.get(`/api/v1/transactions/${vpa}?limit=${limit}`),
  getTransactionStatus: (txn_id) => apiClient.get(`/api/v1/transaction/${txn_id}`),
}

export const userService = {
  getProfile: (vpa) => apiClient.get(`/user/profile/${vpa}`),
  updateProfile: (vpa, data) => apiClient.put(`/user/profile/${vpa}`, data),
  addBeneficiary: (vpa, beneficiary_vpa, name) => 
    apiClient.post(`/user/beneficiary`, { vpa, beneficiary_vpa, name }),
  getBeneficiaries: (vpa) => apiClient.get(`/user/beneficiaries/${vpa}`),
}

export default apiClient
