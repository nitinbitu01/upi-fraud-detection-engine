# FraudNova v7.1 Enhanced Edition

## Architecture Overview

FraudNova is a microservices-based UPI payment fraud detection system with 13-layer fraud analysis, double-entry ledger, and real-time blockchain audit trail.

---

## Services

| Service            | Port | Purpose                          |
|--------------------|------|----------------------------------|
| API Gateway        | 8000 | Rate limiting, routing, SSL      |
| Auth Service       | 8001 | Login, 2FA, device binding       |
| Transaction Service| 8002 | Payment processing               |
| Ledger Service     | 8003 | Double-entry bookkeeping         |
| Fraud Engine       | 8004 | 13-layer fraud detection         |
| PSP Adapter        | 8005 | Bank integration layer           |
| Reconciliation     | 8006 | Daily settlement matching        |
| Device Binding     | 8008 | SIM/IMEI validation              |
| Blockchain Verifier| -    | Background integrity checker     |

---

## New Features in v7.1

### Layer 13: Voice Scam Detection
- Detects active phone calls during transactions
- AI-powered scam keyword analysis via speech-to-text
- Known scammer number database lookup
- Call pattern analysis (scam ring detection)
- **File:** `fraud_engine/voice_scam_detector.py`

### Blockchain Auto-Verification (Every 60 Seconds)
- Continuous hash chain integrity verification
- Hash mismatch, chain break, and index gap detection
- Auto-alerts to compliance team on violations
- **File:** `blockchain/auto_verifier.py`

### 100K TPS Load Testing
- Uses Locust FastHttpUser (5x faster than standard)
- Custom load shape: ramp → sustain → spike → ramp down
- Distributed testing support (20+ worker machines)
- **File:** `load_tests/extreme_load_test.py`

---

## Fraud Detection Layers

| Layer | Name                        | Trigger            |
|-------|-----------------------------|--------------------|
| 0-8   | Core Engine                 | All transactions   |
| 9     | Impossible Travel           | GPS speed > 900km/h|
| 10    | Screen Share Detection      | AnyDesk/TeamViewer |
| 11    | Cooling Period Validator    | New beneficiary    |
| 12    | Behavioral Risk Scoring     | 30-day profile     |
| 13    | Voice Scam Detection (NEW)  | Active call state  |

---

## Quick Start

### 1. Start all services
```bash
docker-compose up -d
```

### 2. Initialize database
```bash
docker exec -i fraudnova-postgres psql -U fraudnova fraudnova_db < database/schema.sql
```

### 3. Run load test
```bash
pip install locust
locust -f load_tests/extreme_load_test.py --host=http://localhost:8000
```

### 4. Monitor dashboards
- **Grafana:** http://localhost:3000 (admin/admin)
- **Prometheus:** http://localhost:9090

---

## Regulatory Compliance

- **RBI 2026:** UPI PIN + Biometric for transactions > Rs.5,000
- **NPCI Limits:** 50 balance checks/day, 25 bank links/day
- **Audit Trail:** Immutable hash-chained audit logs
- **Device Binding:** SIM/IMEI binding with rooted device detection

---

## Tech Stack

- **API:** FastAPI + Kong Gateway
- **Database:** PostgreSQL 15 (transactions + ledger)
- **Cache:** Redis 7 (sessions + velocity tracking)
- **Queue:** Kafka + Celery
- **Monitoring:** Prometheus + Grafana
- **Testing:** Locust (100K TPS capable)
- **Security:** JWT + Biometric + Device Fingerprinting
