import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useAdminAuthStore } from '../store/adminAuthStore'
import { LayoutDashboard, AlertTriangle, Users, TrendingUp, BarChart3, LogOut } from 'lucide-react'

export default function AdminNav() {
  const navigate = useNavigate()
  const { logout } = useAdminAuthStore()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <nav className="fixed top-0 left-0 right-0 bg-white shadow-lg z-50">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-8">
            <h1 className="text-2xl font-bold gradient-text cursor-pointer" onClick={() => navigate('/dashboard')}>
              FraudNova Admin
            </h1>
            <div className="hidden md:flex gap-6">
              <button
                onClick={() => navigate('/dashboard')}
                className="flex items-center gap-2 text-gray-700 hover:text-indigo-600 transition font-semibold"
              >
                <LayoutDashboard size={20} />
                Dashboard
              </button>
              <button
                onClick={() => navigate('/fraud-monitoring')}
                className="flex items-center gap-2 text-gray-700 hover:text-indigo-600 transition font-semibold"
              >
                <AlertTriangle size={20} />
                Fraud Monitoring
              </button>
              <button
                onClick={() => navigate('/users')}
                className="flex items-center gap-2 text-gray-700 hover:text-indigo-600 transition font-semibold"
              >
                <Users size={20} />
                Users
              </button>
              <button
                onClick={() => navigate('/transactions')}
                className="flex items-center gap-2 text-gray-700 hover:text-indigo-600 transition font-semibold"
              >
                <TrendingUp size={20} />
                Transactions
              </button>
              <button
                onClick={() => navigate('/analytics')}
                className="flex items-center gap-2 text-gray-700 hover:text-indigo-600 transition font-semibold"
              >
                <BarChart3 size={20} />
                Analytics
              </button>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-red-600 hover:text-red-700 transition font-semibold"
          >
            <LogOut size={20} />
            <span className="hidden md:inline">Logout</span>
          </button>
        </div>
      </div>
    </nav>
  )
}
