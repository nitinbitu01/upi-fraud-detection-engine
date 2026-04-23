import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAdminAuthStore } from '../store/adminAuthStore'
import { fraudService } from '../services/api'
import AdminNav from '../components/AdminNav'
import { AlertTriangle, CheckCircle, Clock } from 'lucide-react'

export default function FraudMonitoring() {
  const navigate = useNavigate()
  const { isAuthenticated } = useAdminAuthStore()
  const [alerts, setAlerts] = useState([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('PENDING')

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }
    
    fetchFraudAlerts()
  }, [isAuthenticated])

  const fetchFraudAlerts = async () => {
    try {
      const res = await fraudService.getFraudAlerts(100)
      setAlerts(res.data.alerts || [])
    } catch (error) {
      console.error('Error fetching alerts:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleResolveAlert = async (alert_id, resolution) => {
    try {
      await fraudService.resolveFraudAlert(alert_id, resolution)
      setAlerts(alerts.filter(a => a.id !== alert_id))
    } catch (error) {
      console.error('Error resolving alert:', error)
    }
  }

  const getRiskColor = (risk) => {
    if (risk >= 80) return 'bg-red-100 text-red-800'
    if (risk >= 60) return 'bg-orange-100 text-orange-800'
    if (risk >= 40) return 'bg-yellow-100 text-yellow-800'
    return 'bg-green-100 text-green-800'
  }

  if (!isAuthenticated) return null

  return (
    <div className="min-h-screen bg-gray-100">
      <AdminNav />

      <div className="max-w-7xl mx-auto p-6 mt-20">
        <h1 className="text-4xl font-bold text-gray-800 mb-8">Fraud Monitoring & Alerts</h1>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="dashboard-card">
            <p className="text-gray-600 text-sm">Active Alerts</p>
            <p className="text-4xl font-bold text-red-600">{alerts.length}</p>
          </div>
          <div className="dashboard-card">
            <p className="text-gray-600 text-sm">High Risk Cases</p>
            <p className="text-4xl font-bold text-orange-600">
              {alerts.filter(a => a.risk_score >= 80).length}
            </p>
          </div>
          <div className="dashboard-card">
            <p className="text-gray-600 text-sm">Critical Threats</p>
            <p className="text-4xl font-bold text-red-700">
              {alerts.filter(a => a.alert_type === 'BLOCKED_FRAUD').length}
            </p>
          </div>
        </div>

        {/* Alerts Table */}
        <div className="dashboard-card">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Real-Time Fraud Alerts</h2>
          
          {loading ? (
            <p className="text-gray-600 text-center py-8">Loading alerts...</p>
          ) : alerts.length === 0 ? (
            <p className="text-gray-600 text-center py-8">No active fraud alerts</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="px-6 py-3 text-left font-semibold text-gray-700">Time</th>
                    <th className="px-6 py-3 text-left font-semibold text-gray-700">User VPA</th>
                    <th className="px-6 py-3 text-left font-semibold text-gray-700">Alert Type</th>
                    <th className="px-6 py-3 text-left font-semibold text-gray-700">Risk Score</th>
                    <th className="px-6 py-3 text-left font-semibold text-gray-700">Triggered Rules</th>
                    <th className="px-6 py-3 text-left font-semibold text-gray-700">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {alerts.map((alert) => (
                    <tr key={alert.id} className="border-b hover:bg-gray-50">
                      <td className="px-6 py-4">{new Date(alert.created_at).toLocaleString()}</td>
                      <td className="px-6 py-4 font-semibold">{alert.user_vpa}</td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${getRiskColor(alert.risk_score)}`}>
                          {alert.alert_type}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full font-bold ${getRiskColor(alert.risk_score)}`}>
                          {alert.risk_score}%
                        </span>
                      </td>
                      <td className="px-6 py-4 text-xs">{alert.triggered_rules.join(', ')}</td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleResolveAlert(alert.id, 'ALLOWED')}
                            className="px-3 py-1 bg-green-100 text-green-700 rounded hover:bg-green-200 text-xs font-semibold"
                          >
                            Allow
                          </button>
                          <button
                            onClick={() => handleResolveAlert(alert.id, 'BLOCKED')}
                            className="px-3 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200 text-xs font-semibold"
                          >
                            Block
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
