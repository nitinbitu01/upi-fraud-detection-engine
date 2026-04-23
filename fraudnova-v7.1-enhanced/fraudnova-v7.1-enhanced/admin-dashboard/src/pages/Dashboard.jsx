import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAdminAuthStore } from '../store/adminAuthStore'
import { analyticsService } from '../services/api'
import AdminNav from '../components/AdminNav'
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { AlertTriangle, Users, CreditCard, TrendingUp, Shield } from 'lucide-react'

export default function Dashboard() {
  const navigate = useNavigate()
  const { isAuthenticated } = useAdminAuthStore()
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }
    
    fetchDashboardStats()
  }, [isAuthenticated])

  const fetchDashboardStats = async () => {
    try {
      const res = await analyticsService.getDashboardStats()
      setStats(res.data)
    } catch (error) {
      console.error('Error fetching stats:', error)
    } finally {
      setLoading(false)
    }
  }

  if (!isAuthenticated) return null

  return (
    <div className="min-h-screen bg-gray-100">
      <AdminNav />

      <div className="max-w-7xl mx-auto p-6 mt-20">
        <h1 className="text-4xl font-bold text-gray-800 mb-8">Admin Dashboard</h1>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
          <div className="dashboard-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-semibold">Total Users</p>
                <p className="text-3xl font-bold text-gray-800 mt-2">{stats?.total_users || 0}</p>
              </div>
              <Users className="text-blue-500" size={40} />
            </div>
          </div>

          <div className="dashboard-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-semibold">Total Transactions</p>
                <p className="text-3xl font-bold text-gray-800 mt-2">{stats?.total_transactions || 0}</p>
              </div>
              <CreditCard className="text-green-500" size={40} />
            </div>
          </div>

          <div className="dashboard-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-semibold">Fraud Cases</p>
                <p className="text-3xl font-bold text-red-600 mt-2">{stats?.fraud_cases || 0}</p>
              </div>
              <AlertTriangle className="text-red-500" size={40} />
            </div>
          </div>

          <div className="dashboard-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-semibold">Detection Rate</p>
                <p className="text-3xl font-bold text-orange-600 mt-2">{stats?.fraud_detection_rate || 0}%</p>
              </div>
              <Shield className="text-orange-500" size={40} />
            </div>
          </div>

          <div className="dashboard-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-semibold">Total Volume</p>
                <p className="text-3xl font-bold text-purple-600 mt-2">₹{(stats?.total_volume_cr || 0).toFixed(0)}Cr</p>
              </div>
              <TrendingUp className="text-purple-500" size={40} />
            </div>
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="dashboard-card">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Transactions Trend (7 Days)</h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={stats?.transaction_trend || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="count" stroke="#667eea" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="dashboard-card">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Fraud Alerts by Category</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={stats?.fraud_by_category || []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="category" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#ef5350" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="dashboard-card">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <button
              onClick={() => navigate('/fraud-monitoring')}
              className="btn-primary text-left"
            >
              View Fraud Alerts
            </button>
            <button
              onClick={() => navigate('/users')}
              className="btn-primary text-left"
            >
              Manage Users
            </button>
            <button
              onClick={() => navigate('/transactions')}
              className="btn-primary text-left"
            >
              View Transactions
            </button>
            <button
              onClick={() => navigate('/analytics')}
              className="btn-primary text-left"
            >
              Detailed Analytics
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
