# FraudNova Frontend - Features & Demo Guide

## 🎯 User Payment App Features

### 1. Authentication (Login/Signup)
**Location:** `/` (Landing page)

#### Signup Flow
1. Click "Sign Up"
2. Fill in:
   - Full Name: `John Doe`
   - Phone: `+91-9876543210`
   - UPI ID: `johndoe@upi`
   - UPI PIN: `1234`
3. Verify phone (OTP: use any code for demo)
4. Redirected to Dashboard

#### Login Flow
1. UPI ID: `test@upi`
2. PIN: `123456`
3. Click "Login"

### 2. Dashboard
**Location:** `/dashboard` (After login)

Shows:
- ✓ Welcome message with user name
- ✓ Account balance (₹50,000 demo)
- ✓ Today's transaction count
- ✓ Fraud risk level (LOW/MEDIUM/HIGH)
- ✓ 5 recent transactions
- ✓ Quick action buttons

**Demo Interactions:**
- Click "Send Money" → Navigate to send money page
- Click "View History" → See all transactions
- Click "Profile Settings" → Manage account

### 3. Send Money (PhonePe-like)
**Location:** `/send-money`

#### Features:
1. **Recipient Selection**
   - Type UPI ID manually (e.g., `merchant@upi`)
   - Or click recent beneficiaries
   - Auto-complete suggestions

2. **Amount Entry**
   - Visual rupee symbol (₹)
   - Real-time validation
   - Max limit: ₹100,000
   - Pre-set amount buttons (optional)

3. **Transaction Details**
   - Reference notes (Rent, Salary, etc.)
   - Optional payment description
   - Max 100 characters

4. **Security**
   - UPI PIN confirmation (required)
   - Auto-encryption warning
   - Two-factor for amounts > ₹5,000

5. **Submission**
   - Real-time fraud detection response
   - Transaction ID generated
   - Success confirmation
   - Auto-redirect to history

**Demo Test:**
```
Recipient: merchant@upi
Amount: 5000
Notes: Merchant payment
PIN: 123456
```

### 4. Transaction History
**Location:** `/history`

#### Features:
1. **Filter by Status**
   - ALL (default)
   - SUCCESS (green)
   - PENDING (yellow)
   - FAILED (red)
   - BLOCKED_FRAUD (critical)

2. **Transaction Details**
   - Recipient UPI ID
   - Date & time
   - Amount in rupees
   - Transaction status
   - Fraud score (0-100%)
   - Reference notes

3. **Export**
   - CSV download button
   - Includes all visible transactions
   - Named `transactions.csv`

4. **Interactions**
   - Filter by clicking status buttons
   - Click transaction for details
   - Download report

**Demo Workflow:**
1. Login → Dashboard
2. Click "View History"
3. Try different status filters
4. Click "Export CSV" to download
5. View fraud scores for each transaction

### 5. Profile & Settings
**Location:** `/profile`

#### User Information
- **UPI ID** (read-only): test@upi
- **Full Name** (editable)
- **Phone Number** (editable)
- **Account Status**: Active & Verified

#### Beneficiary Management
1. **Add Beneficiary**
   - Click "+ Add Beneficiary" button
   - Enter beneficiary name
   - Enter UPI ID
   - Click "Add"

2. **Beneficiary List**
   - Shows saved beneficiaries
   - Verified badge
   - Click to quick-select in send money

3. **Logout**
   - Red logout button
   - Returns to login page

**Demo Workflow:**
1. Click "Profile Settings"
2. Click "Edit" button
3. Change name/phone
4. Click "Save"
5. Add a beneficiary:
   - Name: Merchant Store
   - UPI: shop@upi
6. Click logout

---

## 👨‍💼 Admin Dashboard Features

### 1. Admin Authentication
**Location:** `/login` (Admin)

#### Login Credentials
```
Email: admin@fraudnova.com
Password: admin123
```

#### Features:
- Email/password login
- Signup option for new admins
- Session management
- Secure token storage

### 2. Main Dashboard
**Location:** `/dashboard` (Admin)

#### KPI Cards
1. **Total Users**: Count of active users
2. **Total Transactions**: Volume processed
3. **Fraud Cases**: Detected cases
4. **Detection Rate**: % of fraud prevented
5. **Total Volume**: Revenue in Crores

#### Charts & Visualization
1. **Transactions Trend** (Line Chart)
   - Last 7 days data
   - Transaction count per day
   - Trend analysis

2. **Fraud by Category** (Bar Chart)
   - Breakdown by fraud type
   - Impossible Travel
   - Screen Share
   - Voice Scam
   - Behavioral Anomaly
   - SIM Change

#### Quick Actions
- View Fraud Alerts
- Manage Users
- View Transactions
- Detailed Analytics

**Demo Interaction:**
1. Login with admin credentials
2. Observe KPI cards updating
3. Check transaction trends
4. Review fraud categories
5. Click "View Fraud Alerts"

### 3. Fraud Monitoring
**Location:** `/fraud-monitoring`

#### Real-Time Alerts Table
Shows active fraud alerts with:
- **Timestamp**: When alert triggered
- **User VPA**: Affected user
- **Alert Type**: Fraud category
  - IMPOSSIBLE_TRAVEL
  - SCREEN_SHARE
  - VOICE_SCAM
  - BEHAVIORAL_ANOMALY
  - SIM_MISMATCH
  - DEVICE_BINDING_FAILED

- **Risk Score**: 0-100% severity
- **Triggered Rules**: Detection rules that fired
- **Action Buttons**:
  - Allow (green) - Override fraud decision
  - Block (red) - Confirm block decision

#### Status Indicators
- **Active Alerts**: Total pending
- **High Risk Cases**: Risk > 80%
- **Critical Threats**: BLOCKED_FRAUD count

**Demo Workflow:**
1. Go to Fraud Monitoring
2. Review active alerts (simulated data)
3. Click "Allow" on low-risk alerts
4. Click "Block" on high-risk alerts
5. Observe alerts disappearing
6. Check statistics updating

### 4. User Management
**Location:** `/users`

**Coming Soon Features:**
- User list with details
- Search/filter users
- Suspend user account
- Block suspicious users
- View user transaction history
- Device binding information
- KYC status

**Placeholder ready for implementation**

### 5. Transaction Management
**Location:** `/transactions`

**Coming Soon Features:**
- All transactions view
- Filter by status/date range
- Transaction details
- Refund management
- Dispute resolution
- Chargeback handling
- Settlement status

**Placeholder ready for implementation**

### 6. Analytics & Reports
**Location:** `/analytics`

**Coming Soon Features:**
- Revenue metrics
- Fraud statistics trends
- Compliance reports
- Export functionality
- Custom date ranges
- PDF report generation

**Placeholder ready for implementation**

---

## 🔍 Fraud Detection Features Visible in UI

### In User App

#### During Send Money
1. **Fraud Risk Badge**
   - Shows in real-time
   - Color-coded (Green/Yellow/Red)
   - Updates after PIN entry

2. **Device Verification**
   - Checks if device is trusted
   - Prompts for biometric if needed
   - Shows device binding status

3. **Two-Factor Authentication**
   - Auto-triggered for amounts > ₹5,000
   - Biometric fingerprint/face
   - OTP verification

#### In Transaction History
1. **Fraud Score**
   - Displayed as percentage
   - Green < 30% (Safe)
   - Yellow 30-70% (Review)
   - Red > 70% (High Risk)

2. **Status Badges**
   - SUCCESS (green)
   - PENDING (yellow)
   - FAILED (red)
   - BLOCKED_FRAUD (critical red)

### In Admin Dashboard

#### Fraud Alerts
1. **Risk Scoring Color Codes**
   - RED: 80-100% (Critical)
   - ORANGE: 60-79% (High)
   - YELLOW: 40-59% (Medium)
   - GREEN: 0-39% (Low)

2. **Alert Categories**
   - **Impossible Travel**: Speed > flight speed
   - **Screen Share**: TeamViewer/AnyDesk detected
   - **Voice Scam**: Active call during transaction
   - **SIM Mismatch**: Different SIM detected
   - **Behavioral**: Unusual user behavior

3. **Decision Making**
   - Allow: Trust the transaction
   - Block: Prevent transaction
   - Review: Manual investigation

---

## 🧪 Complete Demo Scenario

### Scenario 1: Normal Transaction
```
1. Login as test@upi (PIN: 123456)
2. Dashboard shows balance ₹50,000
3. Click "Send Money"
4. Enter recipient: vendor@upi
5. Amount: 2,500 (below ₹5,000)
6. Enter UPI PIN: 123456
7. Fraud score: 15% (LOW RISK)
8. Click "Send ₹2,500"
9. Success confirmation
10. Transaction appears in history (GREEN status)
```

### Scenario 2: High-Value Transaction
```
1. From Dashboard, click "Send Money"
2. Recipient: safebank@upi
3. Amount: 50,000 (above ₹5,000)
4. Amount warning shown: "High-value transaction"
5. Enter UPI PIN: 123456
6. 2FA prompt appears (Use Biometric)
7. Simulate fingerprint: Any input accepted
8. Fraud score: 45% (MEDIUM RISK)
9. Transaction goes to PENDING status
10. After 2-3 seconds: Status → SUCCESS
```

### Scenario 3: Suspicious Transaction (Admin View)
```
1. Login as admin@fraudnova.com (Password: admin123)
2. Go to "Fraud Monitoring"
3. See alerts for suspicious transactions
4. Review risk scores and triggered rules
5. Click "Allow" to override or "Block" to confirm
6. Alert disappears, stats update
7. Check Dashboard - "Fraud Cases" number updates
```

### Scenario 4: Profile Management
```
1. Login as test@upi
2. Click "Profile Settings"
3. Click "Edit"
4. Change name to "Updated Name"
5. Change phone to "+91-9999999999"
6. Click "Save"
7. Changes reflected
8. Click "+ Add Beneficiary"
9. Add: Name=Friend, UPI=friend@upi
10. New beneficiary appears in list
```

---

## 🎨 UI/UX Highlights

### User App Design
- **Color Scheme**: Purple gradient (PhonePe style)
- **Glass Effect**: Frosted glass cards
- **Icons**: Lucide icons throughout
- **Typography**: Clear hierarchy
- **Responsive**: Mobile-first design

### Admin Dashboard Design
- **Color Scheme**: Blue/Indigo theme
- **Cards**: Clean white cards with shadows
- **Charts**: Recharts visualizations
- **Tables**: Sortable, filterable data
- **Status Badges**: Color-coded alerts

---

## 🚀 Advanced Features (Future)

### User App
- [ ] Bill payment integration
- [ ] Mobile recharge
- [ ] DTH services
- [ ] Insurance payments
- [ ] Investment products
- [ ] Loan management
- [ ] Card linking
- [ ] AADH linking
- [ ] Bank account linking

### Admin Dashboard
- [ ] User risk profiling
- [ ] Custom fraud rules
- [ ] ML model tuning
- [ ] Compliance audit trails
- [ ] Real-time dashboards
- [ ] Automated alerts
- [ ] Report generation
- [ ] Team management

---

## 📱 Mobile Responsiveness

Both applications are fully responsive:
- **Desktop**: Full-featured UI
- **Tablet**: Optimized layout
- **Mobile**: Touch-friendly, stacked layout

Test on mobile by:
1. Opening DevTools (F12)
2. Toggle device toolbar (Ctrl+Shift+M)
3. Select device: iPhone, Pixel, etc.
4. Interact normally

---

## 🐛 Common Demo Issues & Solutions

### Issue: "Connection refused" on port 8100
**Solution:** Start backend services first
```bash
docker-compose up -d
```

### Issue: "Cannot POST /auth/login"
**Solution:** Ensure API Gateway is running
```bash
docker ps | grep gateway
```

### Issue: Blank charts/data not loading
**Solution:** Clear browser cache and reload
```
Ctrl+Shift+Delete → Clear cache → F5
```

### Issue: Port 3000/3001 already in use
**Solution:** Kill existing process or change port
```bash
# Port 3000
lsof -ti:3000 | xargs kill -9

# Port 3001
lsof -ti:3001 | xargs kill -9
```

---

## 📚 Additional Resources

- See `FRONTEND_README.md` for detailed setup
- Check `docker-compose.yml` for container configuration
- Review fraud engine docs for detection layers
- API documentation in backend README

---

**Happy testing! 🎉**
