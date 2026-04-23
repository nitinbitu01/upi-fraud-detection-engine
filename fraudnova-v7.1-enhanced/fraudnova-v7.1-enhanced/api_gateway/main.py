# api_gateway/main.py
from fastapi import FastAPI, Request, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
import httpx
import time

app = FastAPI(title="FraudNova UPI Gateway v7.0")
limiter = Limiter(key_func=get_remote_address)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# Service Registry
SERVICES = {
    "auth": "http://auth-service:8001",
    "transaction": "http://transaction-service:8002",
    "ledger": "http://ledger-service:8003",
    "fraud": "http://fraud-service:8004",
    "psp": "http://psp-service:8005",
    "device": "http://device-service:8008"
}

# NPCI Rate Limiting (Redis-based)
from redis import Redis
redis_client = Redis(host='redis', port=6379, decode_responses=True)

async def check_npci_limits(vpa: str, operation: str):
    """
    NPCI 2026 Limits:
    - Balance Check: 50/day
    - Bank Linking: 25/day
    """
    daily_key = f"npci:{vpa}:{operation}:{time.strftime('%Y-%m-%d')}"
    count = redis_client.incr(daily_key)

    if count == 1:
        redis_client.expire(daily_key, 86400)  # 24 hours

    limits = {"balance_check": 50, "bank_link": 25}
    if count > limits.get(operation, 100):
        raise HTTPException(
            status_code=429,
            detail=f"NPCI limit exceeded for {operation}. Try tomorrow."
        )

# Smart Routing with Circuit Breaker
from circuitbreaker import circuit

@circuit(failure_threshold=5, recovery_timeout=60)
async def forward_to_service(service: str, path: str, method: str, **kwargs):
    """Circuit breaker pattern for service calls"""
    async with httpx.AsyncClient(timeout=30.0) as client:
        url = f"{SERVICES[service]}{path}"
        response = await client.request(method, url, **kwargs)
        return response

@app.post("/api/v1/transaction/initiate")
@limiter.limit("100/minute")  # Per-IP rate limit
async def initiate_transaction(request: Request):
    """Main payment endpoint with multi-layer validation"""
    body = await request.json()

    # Step 1: Device binding check
    device_check = await forward_to_service(
        "device", "/validate", "POST",
        json={"vpa": body["sender_vpa"], "device_id": body["device_id"]}
    )

    if device_check.status_code != 200:
        raise HTTPException(403, "Device not trusted")

    # Step 2: NPCI rate limiting
    await check_npci_limits(body["sender_vpa"], "transaction")

    # Step 3: Forward to transaction service
    txn_response = await forward_to_service(
        "transaction", "/process", "POST",
        json=body,
        headers={"X-Idempotency-Key": body["idempotency_key"]}
    )

    return txn_response.json()
