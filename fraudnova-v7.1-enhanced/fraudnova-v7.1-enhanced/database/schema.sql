-- database/schema.sql
-- FraudNova v7.1 Full Database Schema

-- ============================================================
-- ENUMS
-- ============================================================
CREATE TYPE transaction_status AS ENUM (
    'INITIATED', 'PENDING', 'PROCESSING', 'SUCCESS',
    'FAILED', 'REVERSED', 'REFUNDED', 'BLOCKED_FRAUD'
);

-- ============================================================
-- 3.1 Ledger Table (Immutable Double-Entry)
-- ============================================================
CREATE TABLE ledger_entries (
    id BIGSERIAL PRIMARY KEY,
    transaction_id UUID NOT NULL REFERENCES transactions(id),
    entry_type VARCHAR(10) CHECK (entry_type IN ('DEBIT', 'CREDIT')),
    account_vpa VARCHAR(100) NOT NULL,
    amount NUMERIC(15, 2) NOT NULL,
    balance_after NUMERIC(15, 2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'INR',
    timestamp TIMESTAMPTZ DEFAULT NOW(),
    hash_chain VARCHAR(64) NOT NULL, -- SHA256 of (prev_hash + current_data)
    is_reversed BOOLEAN DEFAULT FALSE,
    reversal_id UUID,
    CONSTRAINT ledger_balance_check CHECK (amount > 0)
);

CREATE INDEX idx_ledger_txn ON ledger_entries(transaction_id);
CREATE INDEX idx_ledger_vpa ON ledger_entries(account_vpa);
CREATE INDEX idx_ledger_timestamp ON ledger_entries(timestamp);

-- ============================================================
-- 3.2 Transactions Table (State Machine)
-- ============================================================
CREATE TABLE transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    idempotency_key VARCHAR(100) UNIQUE NOT NULL,
    sender_vpa VARCHAR(100) NOT NULL,
    receiver_vpa VARCHAR(100) NOT NULL,
    amount NUMERIC(15, 2) NOT NULL,
    status transaction_status DEFAULT 'INITIATED',
    psp_reference_id VARCHAR(100),
    fraud_score NUMERIC(5, 2),
    fraud_decision VARCHAR(10), -- ALLOW/REVIEW/BLOCK
    risk_factors JSONB,
    device_info JSONB,
    gps_location POINT,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    settled_at TIMESTAMPTZ,
    CONSTRAINT amount_positive CHECK (amount > 0)
);

CREATE INDEX idx_txn_sender ON transactions(sender_vpa, created_at DESC);
CREATE INDEX idx_txn_status ON transactions(status);
CREATE INDEX idx_txn_idempotency ON transactions(idempotency_key);

-- ============================================================
-- 3.3 Device Identity Table
-- ============================================================
CREATE TABLE device_identity (
    id BIGSERIAL PRIMARY KEY,
    user_vpa VARCHAR(100) NOT NULL,
    device_id VARCHAR(100) NOT NULL, -- IMEI/Android ID
    sim_id VARCHAR(50) NOT NULL,     -- ICCID
    device_fingerprint VARCHAR(64) NOT NULL, -- Hash of device properties
    is_trusted BOOLEAN DEFAULT FALSE,
    is_rooted BOOLEAN DEFAULT FALSE,
    os_version VARCHAR(50),
    app_version VARCHAR(20),
    last_gps_location POINT,
    registered_at TIMESTAMPTZ DEFAULT NOW(),
    last_used_at TIMESTAMPTZ DEFAULT NOW(),
    risk_score NUMERIC(5, 2) DEFAULT 0,
    UNIQUE(user_vpa, device_id)
);

-- ============================================================
-- 3.4 Fraud Alerts Table
-- ============================================================
CREATE TABLE fraud_alerts (
    id BIGSERIAL PRIMARY KEY,
    transaction_id UUID REFERENCES transactions(id),
    user_vpa VARCHAR(100) NOT NULL,
    alert_type VARCHAR(50), -- IMPOSSIBLE_TRAVEL, SCREEN_SHARE, etc.
    severity VARCHAR(20) CHECK (severity IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),
    fraud_probability NUMERIC(5, 4),
    triggered_rules TEXT[],
    analyst_notes TEXT,
    resolved_at TIMESTAMPTZ,
    resolved_by VARCHAR(100),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 3.5 Audit Log (Immutable with Hash Chain)
-- ============================================================
CREATE TABLE audit_logs (
    id BIGSERIAL PRIMARY KEY,
    event_type VARCHAR(50) NOT NULL,
    user_id VARCHAR(100),
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50),
    entity_id VARCHAR(100),
    changes JSONB,
    ip_address INET,
    user_agent TEXT,
    timestamp TIMESTAMPTZ DEFAULT NOW(),
    hash_chain VARCHAR(64) NOT NULL,
    signature VARCHAR(256) -- Digital signature for compliance
);

-- ============================================================
-- Blockchain Audit Log Table
-- ============================================================
CREATE TABLE blockchain_audit_log (
    id BIGSERIAL PRIMARY KEY,
    block_index INTEGER NOT NULL UNIQUE,
    timestamp TIMESTAMPTZ DEFAULT NOW(),
    data TEXT NOT NULL,
    previous_hash VARCHAR(64) NOT NULL,
    hash VARCHAR(64) NOT NULL,
    nonce INTEGER DEFAULT 0
);

-- ============================================================
-- Blockchain Verifications Table
-- ============================================================
CREATE TABLE blockchain_verifications (
    id BIGSERIAL PRIMARY KEY,
    timestamp TIMESTAMPTZ DEFAULT NOW(),
    is_valid BOOLEAN NOT NULL,
    total_blocks INTEGER NOT NULL,
    violations_count INTEGER DEFAULT 0,
    details JSONB
);
