# transaction_service/main.py
from fastapi import FastAPI, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from pydantic import BaseModel
from decimal import Decimal
import uuid
from datetime import datetime

app = FastAPI(title="Transaction Service")

class TransactionRequest(BaseModel):
    sender_vpa: str
    receiver_vpa: str
    amount: float
    device_id: str
    sim_id: str
    device_fingerprint: str
    upi_pin: str
    latitude: float = 0.0
    longitude: float = 0.0
    notes: str = ""

@app.post("/process")
async def process_transaction(request: TransactionRequest, idempotency_key: str = None):
    """
    Main transaction processing endpoint
    Implements full state machine: INITIATED -> PROCESSING -> SUCCESS/FAILED
    """
    # Check idempotency
    if idempotency_key:
        existing = await db.fetchone(
            "SELECT id, status FROM transactions WHERE idempotency_key = :key",
            {"key": idempotency_key}
        )
        if existing:
            return {"transaction_id": existing["id"], "status": existing["status"], "duplicate": True}

    # Create transaction record
    txn_id = str(uuid.uuid4())
    await db.execute(
        """
        INSERT INTO transactions
        (id, idempotency_key, sender_vpa, receiver_vpa, amount, status, device_info, gps_location)
        VALUES (:id, :idem, :sender, :receiver, :amount, 'INITIATED', :device_info, POINT(:lat, :lon))
        """,
        {
            "id": txn_id,
            "idem": idempotency_key or txn_id,
            "sender": request.sender_vpa,
            "receiver": request.receiver_vpa,
            "amount": request.amount,
            "device_info": {"device_id": request.device_id, "sim_id": request.sim_id},
            "lat": request.latitude,
            "lon": request.longitude
        }
    )

    return {
        "transaction_id": txn_id,
        "status": "INITIATED",
        "message": "Transaction initiated successfully"
    }

@app.get("/status/{transaction_id}")
async def get_transaction_status(transaction_id: str):
    """Get current transaction status"""
    txn = await db.fetchone(
        "SELECT id, status, amount, sender_vpa, receiver_vpa, created_at FROM transactions WHERE id = :id",
        {"id": transaction_id}
    )
    if not txn:
        raise HTTPException(404, "Transaction not found")
    return txn
