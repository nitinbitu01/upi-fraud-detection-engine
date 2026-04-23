import axios from 'axios'

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8100'

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('admin_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export const adminAuthService = {
  login: (email, password) => apiClient.post('/admin/login', { email, password }),
  signup: (email, password, name) => apiClient.post('/admin/signup', { email, password, name }),
}

export const fraudService = {
  getFraudAlerts: (limit = 50) => apiClient.get(`/admin/fraud-alerts?limit=${limit}`),
  getFraudStats: () => apiClient.get('/admin/fraud-stats'),
  resolveFraudAlert: (alert_id, resolution) => apiClient.post(`/admin/fraud-alerts/${alert_id}/resolve`, { resolution }),
  getFraudTrends: (days = 30) => apiClient.get(`/admin/fraud-trends?days=${days}`),
}

export const userService = {
  getAllUsers: (limit = 100) => apiClient.get(`/admin/users?limit=${limit}`),
  getUserDetails: (user_id) => apiClient.get(`/admin/users/${user_id}`),
  suspendUser: (user_id, reason) => apiClient.post(`/admin/users/${user_id}/suspend`, { reason }),
  blockUser: (user_id, reason) => apiClient.post(`/admin/users/${user_id}/block`, { reason }),
}

export const transactionService = {
  getAllTransactions: (limit = 100) => apiClient.get(`/admin/transactions?limit=${limit}`),
  getTransactionDetails: (txn_id) => apiClient.get(`/admin/transactions/${txn_id}`),
  getTransactionStats: () => apiClient.get('/admin/transaction-stats'),
  refundTransaction: (txn_id, reason) => apiClient.post(`/admin/transactions/${txn_id}/refund`, { reason }),
}

export const analyticsService = {
  getDashboardStats: () => apiClient.get('/admin/dashboard-stats'),
  getRevenueStats: (period = 'monthly') => apiClient.get(`/admin/revenue-stats?period=${period}`),
  getComplianceReport: () => apiClient.get('/admin/compliance-report'),
}

export default apiClient
