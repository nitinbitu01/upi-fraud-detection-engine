import create from 'zustand'

export const useAdminAuthStore = create((set) => ({
  admin: null,
  token: localStorage.getItem('admin_token'),
  isAuthenticated: !!localStorage.getItem('admin_token'),
  
  login: (adminData, token) => {
    localStorage.setItem('admin_token', token)
    localStorage.setItem('admin', JSON.stringify(adminData))
    set({
      admin: adminData,
      token: token,
      isAuthenticated: true
    })
  },
  
  logout: () => {
    localStorage.removeItem('admin_token')
    localStorage.removeItem('admin')
    set({
      admin: null,
      token: null,
      isAuthenticated: false
    })
  },
  
  setAdmin: (adminData) => set({ admin: adminData })
}))
