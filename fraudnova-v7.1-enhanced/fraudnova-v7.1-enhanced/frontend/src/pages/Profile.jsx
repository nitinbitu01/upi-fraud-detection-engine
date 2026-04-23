import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { userService } from '../services/api'
import Navigation from '../components/app/Navigation'
import { Edit2, Check, X } from 'lucide-react'

export default function Profile() {
  const navigate = useNavigate()
  const { user, logout, setUser, isAuthenticated } = useAuthStore()
  const [editing, setEditing] = useState(false)
  const [loading, setLoading] = useState(false)
  const [beneficiaries, setBeneficiaries] = useState([])
  const [showAddBeneficiary, setShowAddBeneficiary] = useState(false)
  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
  })
  const [beneficiaryForm, setBeneficiaryForm] = useState({
    beneficiary_vpa: '',
    beneficiary_name: '',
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
    } catch (error) {
      console.error('Error fetching beneficiaries:', error)
    }
  }

  const handleProfileUpdate = async () => {
    setLoading(true)
    try {
      const res = await userService.updateProfile(user.vpa, formData)
      setUser(res.data.user)
      setEditing(false)
    } catch (error) {
      console.error('Error updating profile:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAddBeneficiary = async () => {
    setLoading(true)
    try {
      await userService.addBeneficiary(
        user.vpa,
        beneficiaryForm.beneficiary_vpa,
        beneficiaryForm.beneficiary_name
      )
      fetchBeneficiaries()
      setBeneficiaryForm({ beneficiary_vpa: '', beneficiary_name: '' })
      setShowAddBeneficiary(false)
    } catch (error) {
      console.error('Error adding beneficiary:', error)
    } finally {
      setLoading(false)
    }
  }

  if (!isAuthenticated) return null

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 to-pink-600">
      <Navigation />

      <div className="max-w-4xl mx-auto p-4 mt-8 mb-8">
        {/* Profile Section */}
        <div className="glass-effect rounded-2xl p-8 mb-6">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-3xl font-bold gradient-text">My Profile</h1>
            {!editing ? (
              <button
                onClick={() => setEditing(true)}
                className="btn-primary flex items-center gap-2"
              >
                <Edit2 size={20} />
                Edit
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={handleProfileUpdate}
                  disabled={loading}
                  className="btn-primary flex items-center gap-2"
                >
                  <Check size={20} />
                  Save
                </button>
                <button
                  onClick={() => {
                    setEditing(false)
                    setFormData({ name: user?.name || '', phone: user?.phone || '' })
                  }}
                  className="btn-secondary flex items-center gap-2"
                >
                  <X size={20} />
                  Cancel
                </button>
              </div>
            )}
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-gray-700 text-sm font-bold mb-2">UPI ID</label>
              <div className="px-4 py-3 bg-gray-100 rounded-lg text-gray-800 font-semibold">
                {user?.vpa}
              </div>
            </div>

            <div>
              <label className="block text-gray-700 text-sm font-bold mb-2">Full Name</label>
              {editing ? (
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              ) : (
                <div className="px-4 py-3 bg-gray-100 rounded-lg text-gray-800">
                  {formData.name}
                </div>
              )}
            </div>

            <div>
              <label className="block text-gray-700 text-sm font-bold mb-2">Phone Number</label>
              {editing ? (
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              ) : (
                <div className="px-4 py-3 bg-gray-100 rounded-lg text-gray-800">
                  {formData.phone}
                </div>
              )}
            </div>

            <div>
              <label className="block text-gray-700 text-sm font-bold mb-2">Account Status</label>
              <div className="px-4 py-3 bg-green-100 rounded-lg text-green-800 font-semibold">
                ✓ Active & Verified
              </div>
            </div>
          </div>

          <button
            onClick={logout}
            className="btn-secondary w-full mt-8"
          >
            Logout
          </button>
        </div>

        {/* Beneficiaries Section */}
        <div className="glass-effect rounded-2xl p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-800">My Beneficiaries</h2>
            {!showAddBeneficiary && (
              <button
                onClick={() => setShowAddBeneficiary(true)}
                className="btn-primary"
              >
                + Add Beneficiary
              </button>
            )}
          </div>

          {showAddBeneficiary && (
            <div className="bg-white bg-opacity-60 rounded-lg p-6 mb-6 border border-purple-200">
              <h3 className="font-bold text-gray-800 mb-4">Add New Beneficiary</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-gray-700 text-sm font-bold mb-2">Beneficiary Name</label>
                  <input
                    type="text"
                    value={beneficiaryForm.beneficiary_name}
                    onChange={(e) => setBeneficiaryForm({ ...beneficiaryForm, beneficiary_name: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="John Doe"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 text-sm font-bold mb-2">UPI ID</label>
                  <input
                    type="email"
                    value={beneficiaryForm.beneficiary_vpa}
                    onChange={(e) => setBeneficiaryForm({ ...beneficiaryForm, beneficiary_vpa: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    placeholder="john@upi"
                  />
                </div>
              </div>
              <div className="flex gap-2 mt-4">
                <button
                  onClick={handleAddBeneficiary}
                  disabled={loading || !beneficiaryForm.beneficiary_vpa || !beneficiaryForm.beneficiary_name}
                  className="btn-primary flex-1"
                >
                  {loading ? 'Adding...' : 'Add'}
                </button>
                <button
                  onClick={() => setShowAddBeneficiary(false)}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {beneficiaries.length === 0 ? (
            <p className="text-gray-600 text-center py-8">No beneficiaries added yet</p>
          ) : (
            <div className="space-y-3">
              {beneficiaries.map((ben) => (
                <div
                  key={ben.id}
                  className="bg-white bg-opacity-60 rounded-lg p-4 flex items-center justify-between"
                >
                  <div>
                    <p className="font-semibold text-gray-800">{ben.name}</p>
                    <p className="text-sm text-gray-600">{ben.vpa}</p>
                  </div>
                  <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-semibold">
                    Verified
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
