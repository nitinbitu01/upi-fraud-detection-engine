import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { transactionService } from '../services/api'
import Navigation from '../components/app/Navigation'
import { Wallet, Send, History, Settings, TrendingUp } from 'lucide-react'

export default function Dashboard() {
  const navigate = useNavigate()
  const { user, isAuthenticated } = useAuthStore()
  const [balance, setBalance] = useState(0)
  const [recentTransactions, setRecentTransactions] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/')
      return
    }
    
    fetchDashboardData()
  }, [isAuthenticated, user])

  const fetchDashboardData = async () => {
    try {
      if (user?.vpa) {
        const balanceRes = await transactionService.getBalance(user.vpa)
        setBalance(balanceRes.data.balance)
        
        const historyRes = await transactionService.getHistory(user.vpa, 5)
        setRecentTransactions(historyRes.data.transactions || [])
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (!isAuthenticated) return null

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 to-pink-600">
      <Navigation />
      
      <div className="max-w-6xl mx-auto p-4 mt-8">
        {/* Welcome Section */}
        <div className="glass-effect rounded-2xl p-8 mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            Welcome back, {user?.name || 'User'}! 👋
          </h1>
          <p className="text-gray-600">Your UPI: {user?.vpa}</p>
        </div>

        {/* Balance Card */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="glass-effect rounded-2xl p-8">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-semibold mb-2">Total Balance</p>
                <p className="text-4xl font-bold gradient-text">₹{balance.toFixed(2)}</p>
              </div>
              <Wallet className="text-purple-600" size={48} />
            </div>
          </div>

          <div className="glass-effect rounded-2xl p-8">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-semibold mb-2">Today's Transactions</p>
                <p className="text-4xl font-bold text-purple-600">{recentTransactions.length}</p>
              </div>
              <TrendingUp className="text-pink-600" size={48} />
            </div>
          </div>

          <div className="glass-effect rounded-2xl p-8">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-semibold mb-2">Fraud Risk</p>
                <p className="text-4xl font-bold text-green-600">Low</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <div className="w-8 h-8 bg-green-500 rounded-full"></div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="glass-effect rounded-2xl p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              onClick={() => navigate('/send-money')}
              className="btn-primary flex items-center justify-center gap-2"
            >
              <Send size={20} />
              Send Money
            </button>
            <button
              onClick={() => navigate('/history')}
              className="btn-primary flex items-center justify-center gap-2"
            >
              <History size={20} />
              View History
            </button>
            <button
              onClick={() => navigate('/profile')}
              className="btn-primary flex items-center justify-center gap-2"
            >
              <Settings size={20} />
              Profile Settings
            </button>
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="glass-effect rounded-2xl p-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Recent Transactions</h2>
          {recentTransactions.length === 0 ? (
            <p className="text-gray-600 text-center py-8">No transactions yet</p>
          ) : (
            <div className="space-y-4">
              {recentTransactions.map((txn) => (
                <div key={txn.id} className="flex items-center justify-between p-4 bg-white bg-opacity-50 rounded-lg hover:bg-opacity-75 transition">
                  <div>
                    <p className="font-semibold text-gray-800">{txn.receiver_vpa}</p>
                    <p className="text-sm text-gray-600">{new Date(txn.created_at).toLocaleDateString()}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-gray-800">₹{txn.amount}</p>
                    <p className={`text-xs font-semibold ${
                      txn.status === 'SUCCESS' ? 'text-green-600' : 
                      txn.status === 'FAILED' ? 'text-red-600' : 
                      'text-yellow-600'
                    }`}>
                      {txn.status}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
