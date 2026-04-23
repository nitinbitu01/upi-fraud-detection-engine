# 🏗️ FraudNova Frontend Architecture & Flow Diagrams

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    FRAUDNOVA SYSTEM ARCHITECTURE                │
└─────────────────────────────────────────────────────────────────┘

┌───────────────┐         ┌──────────────┐         ┌───────────────┐
│  User App     │         │ Admin        │         │  Backend      │
│  (React)      │         │ Dashboard    │         │  Services     │
│  :3000        │         │ (React)      │         │  :8100-8108   │
│               │         │ :3001        │         │               │
└───────┬───────┘         └──────┬───────┘         └───────┬───────┘
        │                        │                         │
        │                        │      ┌──────────────────┘
        │                        │      │
        └────────────────────────┼──────┴─────────────────────┐
                                 │                            │
                    ┌────────────┴─────────────┐
                    │   API Gateway           │
                    │   (:8100)               │
                    │                         │
                    ├─────────────────────────┤
                    │ • Auth Service (:8101)  │
                    │ • Transaction (:8102)   │
                    │ • Ledger (:8103)        │
                    │ • Fraud Engine (:8104)  │
                    │ • PSP Adapter (:8105)   │
                    │ • Device Bind (:8108)   │
                    └─────────────┬───────────┘
                                  │
                    ┌─────────────┴──────────────┐
                    │                            │
              ┌─────▼─────┐            ┌────────▼──────┐
              │ PostgreSQL│            │     Redis     │
              │ Database  │            │    Cache      │
              └───────────┘            └───────────────┘
```

---

## User Payment App - User Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                      USER APP FLOW DIAGRAM                      │
└─────────────────────────────────────────────────────────────────┘

START
  │
  ▼
┌──────────────────┐
│  Login/Signup    │
│  (/ route)       │
└────────┬─────────┘
         │
    ┌────┴─────┐
    │           │
    ▼           ▼
 LOGIN      SIGNUP
    │           │
    │      ┌────┴──────────────┐
    │      │ Enter Name/Phone  │
    │      │ Enter UPI/PIN     │
    │      │ Verify OTP        │
    │      └────┬──────────────┘
    │           │
    └───────┬───┘
            │
            ▼
    ┌──────────────────┐
    │ Dashboard        │ ◄──┐
    │ (/dashboard)     │   │
    └────┬──┬──┬───────┘   │
         │  │  │           │
    ┌────┘  │  └────┬──────┘
    │       │       │
    ▼       ▼       ▼
┌─────┐ ┌─────┐ ┌───────┐
│Send │ │View │ │Profile│
│Money│ │Hist │ │       │
└──┬──┘ └──┬──┘ └───┬───┘
   │       │        │
   ▼       ▼        ▼
┌─────┐ ┌─────┐ ┌─────┐
│Enter│ │Filter│ │Edit │
│Detl │ │& Exp │ │Ben  │
│s    │ │ort  │ │     │
└──┬──┘ └─────┘ └────┬┘
   │                 │
   ▼                 │
┌──────────────┐     │
│Fraud Check   │     │
│& Auth        │     │
└──────┬───────┘     │
       │             │
       ▼             │
┌──────────────┐     │
│Confirm or    │     │
│Show Error    │     │
└──┬───────┬───┘     │
   │       │         │
   ▼       ▼         │
SUCCESS FAIL        │
   │       │         │
   └───┬───┴─────┬───┘
       │         │
       ▼         ▼
   History   Dashboard
       │         │
       └─────┬───┘
             │
         Return to Dashboard
```

---

## Admin Dashboard - Monitoring Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                   ADMIN DASHBOARD FLOW DIAGRAM                  │
└─────────────────────────────────────────────────────────────────┘

START
  │
  ▼
┌──────────────────┐
│  Login           │
│  (/login)        │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│ Dashboard        │
│ (/dashboard)     │
├──────────────────┤
│ KPI Cards        │
│ • Users          │
│ • Transactions   │
│ • Fraud Cases    │
│ • Detection Rate │
│ • Volume         │
├──────────────────┤
│ Charts           │
│ • Tx Trends      │
│ • Fraud Category │
└────┬─────────┬───┴────┬─────────┐
     │         │        │         │
     ▼         ▼        ▼         ▼
 ┌─────┐  ┌────────┐ ┌────────┐ ┌────────┐
 │User │  │Fraud   │ │Tx      │ │Analytics
 │Mgmt │  │Monitor │ │Mgmt    │ │
 └─────┘  └───┬────┘ └────────┘ └────────┘
              │
              ▼
    ┌──────────────────────┐
    │ Fraud Alerts Table   │
    │ ┌──────────────────┐ │
    │ │Alert Type        │ │
    │ │Risk Score (0-100)│ │ ◄──── Real-Time Updates
    │ │Triggered Rules   │ │
    │ │Status (Pending)  │ │
    │ └──────────────────┘ │
    └──────────┬───────────┘
               │
         ┌─────┴─────┐
         │           │
         ▼           ▼
      ┌────┐      ┌────┐
      │ALLOW│      │BLOCK│
      └──┬─┘      └──┬─┘
         │           │
         ▼           ▼
    ┌─────────────────────┐
    │ Update Database     │
    │ Remove Alert        │
    │ Update Stats        │
    └────────┬────────────┘
             │
             ▼
    ┌─────────────────────┐
    │ Refresh Dashboard   │
    │ KPI Cards Update    │
    │ Charts Refresh      │
    └─────────────────────┘
```

---

## Transaction Processing - Fraud Detection Flow

```
┌─────────────────────────────────────────────────────────────────┐
│             TRANSACTION FRAUD DETECTION FLOW                    │
└─────────────────────────────────────────────────────────────────┘

User Initiates Transaction (Send Money)
         │
         ▼
    ┌─────────────────┐
    │ Validate Input  │
    │ • UPI format    │
    │ • Amount limits │
    │ • Balance check │
    └────────┬────────┘
             │
             ▼
    ┌─────────────────────────┐
    │ 13-Layer Fraud Engine   │
    │                         │
    │ Layer 0-8: Core Rules   │
    │ Layer 9: Impossible     │ ◄── GPS speed > 900 km/h
    │          Travel         │
    │ Layer 10: Screen Share  │ ◄── TeamViewer/AnyDesk
    │ Layer 11: Cooling       │ ◄── New beneficiary
    │           Period        │     max ₹2000 / 24h
    │ Layer 12: Behavioral    │ ◄── Device changes,
    │           Scoring       │     location anomalies
    │ Layer 13: Voice Scam    │ ◄── Phone call active
    │                         │
    └────────┬────────────────┘
             │
             ▼
    ┌─────────────────────────┐
    │ Calculate Fraud Score   │
    │                         │
    │ Score Range: 0-100      │
    │ • 0-20: Low Risk  ✓     │
    │ • 20-50: Medium   ⚠     │
    │ • 50-80: High     ⚠     │
    │ • 80+: Critical   ✗     │
    └────────┬────────────────┘
             │
         ┌───┴───────┬───────────┬──────────┐
         │           │           │          │
         ▼           ▼           ▼          ▼
    Score<20    20-50      50-80      >80
       │         │         │           │
       ▼         ▼         ▼           ▼
    ┌────┐   ┌────┐   ┌────────┐   ┌────────┐
    │AUTO│   │2FA  │  │REVIEW  │   │BLOCK   │
    │APP │   │REQ  │  │ALERT   │   │FRAUD   │
    │ROVE│   │     │  │ADMIN   │   │TRANS   │
    └────┘   └────┘   └────────┘   └────────┘
       │       │        │            │
       ▼       ▼        ▼            ▼
    SUCCESS PENDING  PENDING      BLOCKED
                     (Manual)    (Declined)
```

---

## State Management Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    STATE MANAGEMENT FLOW                        │
└─────────────────────────────────────────────────────────────────┘

USER APP (Zustand Store)
┌─────────────────────┐
│ authStore           │
├─────────────────────┤
│ user: {             │
│   vpa: string       │
│   name: string      │
│   phone: string     │
│   balance: number   │
│ }                   │
│                     │
│ token: string       │
│ isAuthenticated: bool
│                     │
│ Actions:            │
│ • login(user, tok)  │
│ • logout()          │
│ • setUser(user)     │
└─────────────────────┘
         │
    ┌────┴────────────┐
    │                 │
    ▼                 ▼
Components        API Calls
(Read Store)      (Update Store)

ADMIN DASHBOARD (Zustand Store)
┌─────────────────────┐
│ adminAuthStore      │
├─────────────────────┤
│ admin: {            │
│   email: string     │
│   name: string      │
│   role: string      │
│ }                   │
│                     │
│ token: string       │
│ isAuthenticated: bool
│                     │
│ Actions:            │
│ • login(admin, tok) │
│ • logout()          │
│ • setAdmin(admin)   │
└─────────────────────┘
         │
    ┌────┴────────────┐
    │                 │
    ▼                 ▼
Components        API Calls
(Read Store)      (Update Store)
```

---

## API Call Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                      API CALL FLOW                              │
└─────────────────────────────────────────────────────────────────┘

Component
    │
    ▼
┌─────────────────────┐
│ User Action Event   │
│ (Click, Submit)     │
└────────┬────────────┘
         │
         ▼
┌─────────────────────┐
│ API Service Call    │
│ (api.js)            │
└────────┬────────────┘
         │
         ▼
┌─────────────────────┐
│ Axios Instance      │
│ • Add Auth token    │
│ • Set headers       │
│ • Intercept errors  │
└────────┬────────────┘
         │
         ▼
┌─────────────────────┐
│ HTTP Request        │
│ to :8100            │
└────────┬────────────┘
         │
         ▼
┌─────────────────────┐
│ API Gateway         │
│ (:8100)             │
└────────┬────────────┘
         │
         ▼
┌─────────────────────┐
│ Route to Service    │
│ • Auth :8101        │
│ • Tx :8102          │
│ • etc...            │
└────────┬────────────┘
         │
         ▼
┌─────────────────────┐
│ Service Response    │
└────────┬────────────┘
         │
         ▼
┌─────────────────────┐
│ Parse JSON Response │
└────────┬────────────┘
         │
         ▼
┌─────────────────────┐
│ Update Store        │
│ (Zustand)           │
└────────┬────────────┘
         │
         ▼
┌─────────────────────┐
│ Component Re-render │
│ (Display Data)      │
└─────────────────────┘
```

---

## Data Flow - Send Money Transaction

```
┌─────────────────────────────────────────────────────────────────┐
│          SEND MONEY - COMPLETE DATA FLOW                        │
└─────────────────────────────────────────────────────────────────┘

USER ENTERS DETAILS
    │
    ├─ Recipient UPI: merchant@upi
    ├─ Amount: ₹5000
    ├─ Notes: Payment
    └─ PIN: ••••
    
    ▼
┌─────────────────────────────────┐
│ Form Validation                 │
│ • Check UPI format              │
│ • Verify amount (1-100000)      │
│ • Confirm PIN entered           │
└────────┬────────────────────────┘
         │
         ▼
┌─────────────────────────────────┐
│ API: POST /transaction/initiate  │
│                                 │
│ Payload: {                      │
│   receiver_vpa: merchant@upi,   │
│   amount: 5000,                 │
│   notes: Payment,               │
│   idempotency_key: timestamp    │
│ }                               │
└────────┬────────────────────────┘
         │
         ▼
┌─────────────────────────────────┐
│ Gateway Processing              │
│ • Validate request              │
│ • Rate limiting check           │
│ • CORS verification             │
└────────┬────────────────────────┘
         │
         ▼
┌─────────────────────────────────┐
│ Route to Services               │
│                                 │
│ Transaction Service (:8102)     │
│ ├─ Create transaction record    │
│ ├─ Set status: INITIATED        │
│ └─ Return txn_id                │
│                                 │
│ Fraud Engine (:8104)            │
│ ├─ Run 13-layer detection       │
│ ├─ Calculate fraud score        │
│ └─ Set fraud_decision           │
│                                 │
│ Auth Service (:8101)            │
│ ├─ Verify UPI PIN               │
│ ├─ Check 2FA if needed          │
│ └─ Approve/Reject               │
│                                 │
│ Device Service (:8108)          │
│ ├─ Validate device binding      │
│ ├─ Check SIM match              │
│ └─ Verify fingerprint           │
└────────┬────────────────────────┘
         │
         ▼
┌─────────────────────────────────┐
│ Ledger Service (:8103)          │
│                                 │
│ Create Double-Entry Records:    │
│ 1. DEBIT sender account         │
│ 2. CREDIT receiver account      │
│ (Both must succeed or both fail) │
└────────┬────────────────────────┘
         │
         ▼
┌─────────────────────────────────┐
│ PSP Adapter (:8105)             │
│                                 │
│ Send to Bank PSP:               │
│ • Initiate debit request        │
│ • Include fraud decision        │
│ • Get PSP reference ID          │
└────────┬────────────────────────┘
         │
         ▼
┌─────────────────────────────────┐
│ Response Aggregation            │
│                                 │
│ Combine results:                │
│ • transaction_id                │
│ • status                        │
│ • fraud_score                   │
│ • fraud_decision                │
│ • psp_reference_id              │
└────────┬────────────────────────┘
         │
         ▼
┌─────────────────────────────────┐
│ Return to Frontend              │
│ Status: 200 OK                  │
│                                 │
│ Response: {                     │
│   transaction_id: uuid,         │
│   status: SUCCESS/FAILED,       │
│   fraud_score: 25%,             │
│   fraud_decision: ALLOW         │
│ }                               │
└────────┬────────────────────────┘
         │
         ▼
┌─────────────────────────────────┐
│ Frontend Update                 │
│                                 │
│ Show Success/Error              │
│ Display fraud score             │
│ Update balance                  │
│ Add to transaction history      │
│ Redirect to history             │
└─────────────────────────────────┘
```

---

## Component Hierarchy

```
USER APP COMPONENT TREE
┌─────────────────────────────────────────────┐
│ App.jsx (Router Setup)                      │
├─────────────────────────────────────────────┤
│                                             │
├─ <Routes>                                  │
│  ├─ / → <Login />                           │
│  │   └─ Login/Signup Form                  │
│  │                                          │
│  ├─ /dashboard → <Dashboard />              │
│  │   ├─ <Navigation />                      │
│  │   ├─ Welcome Card                        │
│  │   ├─ KPI Cards (3x)                      │
│  │   ├─ Quick Actions                       │
│  │   └─ Recent Transactions                 │
│  │                                          │
│  ├─ /send-money → <SendMoney />             │
│  │   ├─ <Navigation />                      │
│  │   ├─ Beneficiary Selection               │
│  │   ├─ Amount Entry                        │
│  │   ├─ Transaction Details                 │
│  │   ├─ UPI PIN Confirmation                │
│  │   └─ Submit Button                       │
│  │                                          │
│  ├─ /history → <TransactionHistory />       │
│  │   ├─ <Navigation />                      │
│  │   ├─ Filter Buttons                      │
│  │   ├─ Export Button                       │
│  │   └─ Transaction List                    │
│  │                                          │
│  └─ /profile → <Profile />                  │
│      ├─ <Navigation />                      │
│      ├─ Profile Form                        │
│      ├─ Edit/Save Buttons                   │
│      ├─ Beneficiary Section                 │
│      └─ Logout Button                       │
│                                             │
└─────────────────────────────────────────────┘

ADMIN DASHBOARD COMPONENT TREE
┌─────────────────────────────────────────────┐
│ App.jsx (Router Setup)                      │
├─────────────────────────────────────────────┤
│                                             │
├─ <Routes>                                  │
│  ├─ /login → <Login />                      │
│  │   └─ Email/Password Form                │
│  │                                          │
│  ├─ /dashboard → <Dashboard />              │
│  │   ├─ <AdminNav />                        │
│  │   ├─ KPI Cards (5x)                      │
│  │   ├─ LineChart (Trends)                  │
│  │   ├─ BarChart (Fraud Category)           │
│  │   └─ Quick Action Buttons                │
│  │                                          │
│  ├─ /fraud-monitoring → <FraudMonitoring /> │
│  │   ├─ <AdminNav />                        │
│  │   ├─ Stats Cards (3x)                    │
│  │   ├─ Alerts Table                        │
│  │   └─ Allow/Block Buttons                 │
│  │                                          │
│  ├─ /users → <Users />                      │
│  │   ├─ <AdminNav />                        │
│  │   └─ Placeholder (Coming Soon)           │
│  │                                          │
│  ├─ /transactions → <Transactions />        │
│  │   ├─ <AdminNav />                        │
│  │   └─ Placeholder (Coming Soon)           │
│  │                                          │
│  └─ /analytics → <Analytics />              │
│      ├─ <AdminNav />                        │
│      └─ Placeholder (Coming Soon)           │
│                                             │
└─────────────────────────────────────────────┘
```

---

## Deployment Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│              DOCKER COMPOSE DEPLOYMENT STACK                    │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────┐
│     Docker Compose (docker-compose.yml)     │
├─────────────────────────────────────────────┤
│                                             │
│  ┌──────────────────┐  ┌─────────────────┐  │
│  │ frontend-app     │  │ admin-dashboard │  │
│  │ (Node + Vite)    │  │ (Node + Vite)   │  │
│  │ Port: 3000       │  │ Port: 3001      │  │
│  │ Build: ./frontend│  │ Build: ./admin- │  │
│  │        /Dockerfile   │         dashboard  │
│  │                  │  │ /Dockerfile     │  │
│  └────────┬─────────┘  └────────┬────────┘  │
│           │                     │           │
│           └──────────┬──────────┘           │
│                      │                      │
│                      ▼                      │
│  ┌──────────────────────────────────────┐   │
│  │         API Gateway                   │   │
│  │         Port: 8100                    │   │
│  │  ┌────────────────────────────────┐   │   │
│  │  │ Auth Service (:8101)           │   │   │
│  │  │ Transaction Service (:8102)    │   │   │
│  │  │ Ledger Service (:8103)         │   │   │
│  │  │ Fraud Engine (:8104)           │   │   │
│  │  │ PSP Adapter (:8105)            │   │   │
│  │  │ Device Service (:8108)         │   │   │
│  │  └────────────┬───────────────────┘   │   │
│  └───────────────┼────────────────────────┘   │
│                  │                            │
│        ┌─────────┼─────────┐                 │
│        │         │         │                 │
│        ▼         ▼         ▼                 │
│  ┌──────────┐ ┌─────────┐ ┌────────────┐    │
│  │ PostgreSQL  Redis      Kafka/        │    │
│  │ Database  Cache        Zookeeper    │    │
│  │ Port:     Port:        Port:        │    │
│  │ 5433      6380         9093/2182    │    │
│  └──────────┘ └─────────┘ └────────────┘    │
│                                             │
└─────────────────────────────────────────────┘

Access Points:
├─ User App: http://localhost:3000
├─ Admin Dashboard: http://localhost:3001
├─ API Gateway: http://localhost:8100
├─ Grafana: http://localhost:3002
├─ Prometheus: http://localhost:9091
└─ PostgreSQL: localhost:5433
```

---

## Summary

These diagrams show:
1. ✅ Complete system architecture
2. ✅ User and admin flow patterns
3. ✅ Fraud detection processing
4. ✅ State management design
5. ✅ API communication flow
6. ✅ Component hierarchy
7. ✅ Docker deployment stack

All integrated and ready for production use! 🚀
