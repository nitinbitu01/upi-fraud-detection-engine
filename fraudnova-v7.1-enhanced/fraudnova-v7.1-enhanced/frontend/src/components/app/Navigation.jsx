import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import { Home, Send, History, User, LogOut } from 'lucide-react'

export default function Navigation() {
  const navigate = useNavigate()
  const { logout } = useAuthStore()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <nav className="glass-effect shadow-lg">
      <div className="max-w-6xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-8">
            <h1 className="text-2xl font-bold gradient-text cursor-pointer" onClick={() => navigate('/dashboard')}>
              FraudNova
            </h1>
            <div className="hidden md:flex gap-6">
              <button
                onClick={() => navigate('/dashboard')}
                className="flex items-center gap-2 text-gray-700 hover:text-purple-600 transition font-semibold"
              >
                <Home size={20} />
                Home
              </button>
              <button
                onClick={() => navigate('/send-money')}
                className="flex items-center gap-2 text-gray-700 hover:text-purple-600 transition font-semibold"
              >
                <Send size={20} />
                Send
              </button>
              <button
                onClick={() => navigate('/history')}
                className="flex items-center gap-2 text-gray-700 hover:text-purple-600 transition font-semibold"
              >
                <History size={20} />
                History
              </button>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/profile')}
              className="flex items-center gap-2 text-gray-700 hover:text-purple-600 transition"
            >
              <User size={20} />
            </button>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 text-red-600 hover:text-red-700 transition font-semibold"
            >
              <LogOut size={20} />
              <span className="hidden md:inline">Logout</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  )
}
