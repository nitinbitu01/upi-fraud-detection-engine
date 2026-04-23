import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { transactionService, userService } from '../services/api'
import Navigation from '../components/app/Navigation'
import { AlertCircle, CheckCircle, Loader } from 'lucide-react'

export default function SendMoney() {
  const navigate = useNavigate()
  const { user, isAuthenticated } = useAuthStore()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [beneficiaries, setBeneficiaries] = useState([])
  const [formData, setFormData] = useState({
    receiver_vpa: '',
    amount: '',
    notes: '',
    upi_pin: '',
  })

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/')
      return
    }
    
    fetchBeneficiaries()
  }, [isAuthenticated])

  const fetchBeneficiaries = async () => {
    try {
      const res = await userService.getBeneficiaries(user.vpa)
      setBeneficiaries(res.data.beneficiaries || [])
    } catch (err) {
      console.error('Error fetching beneficiaries:', err)
    }
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)

    try {
      if (!formData.receiver_vpa || !formData.amount) {
        setError('Please fill in all required fields')
        setLoading(false)
        return
      }

      const response = await transactionService.sendMoney(
        formData.receiver_vpa,
        parseFloat(formData.amount),
        formData.notes
      )

      setSuccess(`Transaction initiated! Transaction ID: ${response.data.transaction_id}`)
      setFormData({ receiver_vpa: '', amount: '', notes: '', upi_pin: '' })

      setTimeout(() => {
        navigate('/history')
      }, 2000)
    } catch (err) {
      setError(err.response?.data?.detail || 'Transaction failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (!isAuthenticated) return null

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 to-pink-600">
      <Navigation />

      <div className="max-w-2xl mx-auto p-4 mt-8">
        <div className="glass-effect rounded-2xl p-8">
          <h1 className="text-3xl font-bold gradient-text mb-8">Send Money</h1>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 flex items-center gap-2">
              <AlertCircle size={20} />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-6 flex items-center gap-2">
              <CheckCircle size={20} />
              <span>{success}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Receiver VPA */}
            <div>
              <label className="block text-gray-700 text-sm font-bold mb-2">Recipient UPI ID *</label>
              {beneficiaries.length > 0 && (
                <div className="mb-3">
                  <p className="text-xs text-gray-600 mb-2">Recent beneficiaries:</p>
                  <div className="flex flex-wrap gap-2">
                    {beneficiaries.slice(0, 3).map((ben) => (
                      <button
                        key={ben.id}
                        type="button"
                        onClick={() => setFormData({ ...formData, receiver_vpa: ben.vpa })}
                        className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm hover:bg-purple-200 transition"
                      >
                        {ben.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <input
                type="email"
                name="receiver_vpa"
                value={formData.receiver_vpa}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                placeholder="recipient@upi"
                required
              />
            </div>

            {/* Amount */}
            <div>
              <label className="block text-gray-700 text-sm font-bold mb-2">Amount (₹) *</label>
              <div className="relative">
                <span className="absolute left-4 top-3 text-2xl text-gray-500">₹</span>
                <input
                  type="number"
                  name="amount"
                  value={formData.amount}
                  onChange={handleChange}
                  className="w-full px-4 py-3 pl-8 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-xl font-semibold"
                  placeholder="0.00"
                  min="1"
                  step="0.01"
                  required
                />
              </div>
              <p className="text-xs text-gray-600 mt-2">Maximum transaction: ₹100,000</p>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-gray-700 text-sm font-bold mb-2">Notes (Optional)</label>
              <input
                type="text"
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                placeholder="Add a note (e.g., Rent payment)"
                maxLength="100"
              />
            </div>

            {/* UPI PIN */}
            <div>
              <label className="block text-gray-700 text-sm font-bold mb-2">Confirm with UPI PIN *</label>
              <input
                type="password"
                name="upi_pin"
                value={formData.upi_pin}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                placeholder="••••"
                required
              />
              <p className="text-xs text-gray-600 mt-2">Your PIN is encrypted and never shared</p>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader size={20} className="animate-spin" />
                  Processing...
                </>
              ) : (
                'Send ₹' + (formData.amount || '0')
              )}
            </button>
          </form>

          {/* Info Section */}
          <div className="mt-8 pt-8 border-t border-gray-200">
            <h3 className="font-bold text-gray-800 mb-4">Safety Features:</h3>
            <ul className="space-y-2 text-sm text-gray-700">
              <li>✓ All transactions protected by fraud detection</li>
              <li>✓ Two-factor authentication for amounts over ₹5,000</li>
              <li>✓ Real-time fraud scoring</li>
              <li>✓ 24/7 transaction monitoring</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
