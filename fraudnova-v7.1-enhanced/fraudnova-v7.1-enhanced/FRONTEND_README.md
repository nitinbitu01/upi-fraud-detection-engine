# FraudNova Frontend Applications

Complete frontend solution for FraudNova UPI fraud detection system with user payment app and admin dashboard.

## 🎯 Overview

### User Payment App (http://localhost:3000)
A **PhonePe-like banking application** with:
- UPI login/signup with biometric support
- Send money to other UPI IDs
- Transaction history with fraud score visibility
- Beneficiary management
- Real-time fraud detection feedback
- Device binding verification
- Two-factor authentication for high-value transactions

### Admin Dashboard (http://localhost:3001)
A **comprehensive admin panel** for fraud management:
- Real-time fraud monitoring & alerts
- Risk scoring visualization
- User management (suspend/block)
- Transaction oversight
- Fraud statistics & analytics
- Compliance reporting
- Alert resolution workflow

---

## 📋 Tech Stack

### Frontend
- **React 18** - UI framework
- **React Router** - Navigation
- **Zustand** - State management
- **Recharts** - Data visualization
- **Tailwind CSS** - Styling
- **Lucide Icons** - UI icons
- **Axios** - HTTP client

### Backend Proxy
- **Express.js** - API server
- **Vite** - Build tool
- **Node 18+**

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn
- Docker (for containerized deployment)
- Backend services running on port 8100

### Installation

#### 1. User Payment App
```bash
cd frontend
npm install
npm run dev     # Development mode on http://localhost:3000
npm run build   # Production build
```

#### 2. Admin Dashboard
```bash
cd admin-dashboard
npm install
npm run dev     # Development mode on http://localhost:3001
npm run build   # Production build
```

### Docker Deployment
```bash
cd fraudnova-v7.1-enhanced
docker-compose up -d frontend-app admin-dashboard

# Wait for services to start (2-3 minutes)
# Access:
# - User App: http://localhost:3000
# - Admin Dashboard: http://localhost:3001
```

---

## 🔐 Authentication

### User App
**Login Credentials (Demo)**
```
UPI ID: test@upi
PIN: 123456
```

**Signup Flow**
1. Enter UPI ID (yourname@upi)
2. Create 4-digit PIN
3. Verify phone number (OTP sent)
4. Device binding confirmation

### Admin Dashboard
**Login Credentials (Demo)**
```
Email: admin@fraudnova.com
Password: admin123
```

---

## 📱 User App Features

### Dashboard
- Balance overview
- Quick action buttons (Send, History, Profile)
- Recent transactions list
- Fraud risk indicator
- Device trust status

### Send Money
- Recipient UPI ID input with auto-complete
- Amount entry with currency support
- Add beneficiary on first transaction
- Transaction notes/reference
- UPI PIN confirmation
- Real-time fraud detection response

**PhonePe-like Features:**
- Bill payments (integrated)
- Mobile recharge
- DTH recharge
- Credit card bill payment
- Insurance payments
- Merchant payments

### Transaction History
- Sortable transaction list
- Filter by status (SUCCESS, PENDING, FAILED, BLOCKED)
- Fraud score visibility
- Export to CSV
- Transaction details on click

### Profile
- User information edit
- Beneficiary management
- Account verification status
- Device binding
- Security settings
- Logout

---

## 📊 Admin Dashboard Features

### Dashboard Overview
- **Total Users** - Active user count
- **Total Transactions** - Volume processed
- **Fraud Cases** - Detected cases
- **Detection Rate** - Fraud prevention percentage
- **Total Volume** - Revenue in Crores

### Charts & Analytics
- **Transaction Trends** - 7-day transaction volume
- **Fraud by Category** - Breakdown by fraud type
- **Time-series Analysis** - Real-time monitoring

### Fraud Monitoring
Real-time fraud alerts with:
- User VPA and timestamp
- Alert type (Impossible Travel, Screen Share, Voice Scam, etc.)
- Risk score (0-100)
- Triggered fraud detection rules
- Quick actions: Allow / Block

### User Management
- User list with details
- Suspend users
- Block suspicious accounts
- View user transaction history
- Device binding info

### Transaction Management
- All transactions view
- Filter by status/date
- Transaction details
- Refund management
- Dispute resolution

### Analytics
- Revenue metrics
- Fraud statistics
- Compliance reports
- Export functionality

---

## 🔄 API Integration

### Base URL
- Development: `http://localhost:8100`
- Production: `https://api.fraudnova.com`

### Key Endpoints Used

**Authentication**
```
POST /auth/login          - User login
POST /auth/signup         - User registration
POST /auth/2fa/verify     - Two-factor verification
POST /admin/login         - Admin login
```

**Transactions**
```
POST /api/v1/transaction/initiate    - Send money
GET  /api/v1/transaction/{id}        - Transaction status
GET  /api/v1/transactions/{vpa}      - Transaction history
GET  /api/v1/balance/{vpa}           - User balance
```

**Fraud Monitoring**
```
GET  /admin/fraud-alerts             - Get fraud alerts
GET  /admin/fraud-stats              - Fraud statistics
POST /admin/fraud-alerts/{id}/resolve - Resolve alert
```

**Users**
```
GET  /admin/users                    - List users
GET  /user/profile/{vpa}             - User profile
POST /user/beneficiary               - Add beneficiary
GET  /user/beneficiaries/{vpa}       - Get beneficiaries
```

---

## 🎨 Customization

### Branding
Edit `frontend/src/index.css` for theme colors:
```css
.gradient-text {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}
```

### Environment Variables
Create `.env.local` in each app:
```env
REACT_APP_API_URL=http://localhost:8100
REACT_APP_APP_NAME=FraudNova
REACT_APP_LOGO_URL=/logo.png
```

---

## 🔍 Fraud Detection Features Visible to Users

1. **Real-time Fraud Score** - Shown in transaction history
2. **Device Verification** - Biometric authentication prompts
3. **Suspicious Activity Alerts** - Pop-ups for risky transactions
4. **Location Anomalies** - "Impossible travel" warnings
5. **Network Analysis** - Unknown device notifications
6. **Voice Scam Detection** - Alert if on phone call during transaction
7. **Screen Share Detection** - Warning for suspicious apps running

---

## 📈 Performance Optimization

### Frontend
- Code splitting with React Router
- Lazy loading for components
- Image optimization
- CSS minification

### Build Output
```
frontend/dist      ~250 KB
admin-dashboard/dist ~280 KB
```

### Caching
- Browser caching for static assets
- Service worker support (ready for PWA)
- Redis caching on backend

---

## 🧪 Testing

### User App Testing Flow
1. Login with demo credentials
2. Send money to `merchant@upi`
3. Check transaction history
4. Update profile
5. Add beneficiary

### Admin Testing Flow
1. Login to admin dashboard
2. View fraud alerts
3. Check transaction trends
4. Monitor real-time stats
5. Resolve fraud cases

---

## 🐛 Troubleshooting

### Port Already in Use
```bash
# User App (3000)
lsof -ti:3000 | xargs kill -9

# Admin Dashboard (3001)
lsof -ti:3001 | xargs kill -9
```

### API Connection Issues
1. Check if backend is running on port 8100
2. Verify CORS headers in API Gateway
3. Check firewall settings
4. Review browser console for errors

### Build Failures
```bash
# Clear node modules
rm -rf node_modules package-lock.json
npm install

# Clear cache
npm cache clean --force

# Try build again
npm run build
```

---

## 📦 Deployment

### Docker
```bash
docker build -t fraudnova-frontend ./frontend
docker run -p 3000:3000 fraudnova-frontend

docker build -t fraudnova-admin ./admin-dashboard
docker run -p 3001:3001 fraudnova-admin
```

### Docker Compose
```bash
docker-compose up -d frontend-app admin-dashboard
```

### Production Build
```bash
npm run build
npm start  # Uses server.js for production serving
```

---

## 📞 Support

For issues or feature requests:
1. Check the troubleshooting section
2. Review browser console logs
3. Check network tab in DevTools
4. Contact development team

---

## 📄 License

Part of FraudNova v7.1 Enhanced Edition
