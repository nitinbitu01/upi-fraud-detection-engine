import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { transactionService } from '../services/api'
import Navigation from '../components/app/Navigation'
import { Filter, Download } from 'lucide-react'

export default function TransactionHistory() {
  const navigate = useNavigate()
  const { user, isAuthenticated } = useAuthStore()
  const [transactions, setTransactions] = useState([])
  const [filteredTxns, setFilteredTxns] = useState([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('ALL')

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/')
      return
    }
    
    fetchTransactionHistory()
  }, [isAuthenticated])

  useEffect(() => {
    filterTransactions()
  }, [statusFilter, transactions])

  const fetchTransactionHistory = async () => {
    try {
      const res = await transactionService.getHistory(user.vpa, 50)
      setTransactions(res.data.transactions || [])
    } catch (error) {
      console.error('Error fetching history:', error)
    } finally {
      setLoading(false)
    }
  }

  const filterTransactions = () => {
    if (statusFilter === 'ALL') {
      setFilteredTxns(transactions)
    } else {
      setFilteredTxns(transactions.filter(txn => txn.status === statusFilter))
    }
  }

  const getStatusColor = (status) => {
    switch(status) {
      case 'SUCCESS': return 'text-green-600 bg-green-50'
      case 'FAILED': return 'text-red-600 bg-red-50'
      case 'PENDING': return 'text-yellow-600 bg-yellow-50'
      case 'BLOCKED_FRAUD': return 'text-red-700 bg-red-100'
      default: return 'text-gray-600 bg-gray-50'
    }
  }

  const downloadCSV = () => {
    const headers = ['Date', 'Recipient', 'Amount', 'Status', 'Notes']
    const rows = filteredTxns.map(txn => [
      new Date(txn.created_at).toLocaleDateString(),
      txn.receiver_vpa,
      `₹${txn.amount}`,
      txn.status,
      txn.notes || '-'
    ])
    
    const csv = [headers, ...rows].map(row => row.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'transactions.csv'
    a.click()
  }

  if (!isAuthenticated) return null

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 to-pink-600">
      <Navigation />

      <div className="max-w-4xl mx-auto p-4 mt-8 mb-8">
        <div className="glass-effect rounded-2xl p-8">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-3xl font-bold gradient-text">Transaction History</h1>
            <button
              onClick={downloadCSV}
              className="btn-primary flex items-center gap-2"
            >
              <Download size={20} />
              Export CSV
            </button>
          </div>

          {/* Filters */}
          <div className="mb-6 flex items-center gap-4">
            <Filter size={20} className="text-gray-600" />
            <div className="flex gap-2 flex-wrap">
              {['ALL', 'SUCCESS', 'PENDING', 'FAILED', 'BLOCKED_FRAUD'].map(status => (
                <button
                  key={status}
                  onClick={() => setStatusFilter(status)}
                  className={`px-4 py-2 rounded-lg font-semibold transition ${
                    statusFilter === status
                      ? 'btn-primary'
                      : 'bg-white text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          {/* Transaction List */}
          {loading ? (
            <div className="text-center py-12">
              <p className="text-gray-600">Loading transactions...</p>
            </div>
          ) : filteredTxns.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-600">No transactions found</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredTxns.map((txn) => (
                <div
                  key={txn.id}
                  className="bg-white bg-opacity-60 rounded-lg p-4 hover:bg-opacity-100 transition cursor-pointer border border-gray-200"
                >
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-center">
                    <div>
                      <p className="font-semibold text-gray-800">{txn.receiver_vpa}</p>
                      <p className="text-xs text-gray-600">{new Date(txn.created_at).toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Amount</p>
                      <p className="font-bold text-gray-800">₹{txn.amount.toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Notes</p>
                      <p className="text-sm text-gray-800">{txn.notes || '-'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Fraud Score</p>
                      <p className={`font-bold ${txn.fraud_score > 50 ? 'text-red-600' : txn.fraud_score > 20 ? 'text-yellow-600' : 'text-green-600'}`}>
                        {txn.fraud_score}%
                      </p>
                    </div>
                    <div className="text-right">
                      <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(txn.status)}`}>
                        {txn.status}
                      </span>
                    </div>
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
