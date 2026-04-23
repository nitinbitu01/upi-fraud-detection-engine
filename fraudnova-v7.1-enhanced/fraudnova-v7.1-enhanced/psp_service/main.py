# psp_service/main.py
from fastapi import FastAPI, BackgroundTasks
import httpx
import asyncio
from celery import Celery

app = FastAPI(title="PSP Adapter Service")
celery_app = Celery('psp_tasks', broker='redis://redis:6379/0')

class PSPAdapter:
    """
    Handles communication with sponsor bank's PSP system
    Supports async responses and retry logic
    """

    PSP_BASE_URL = "https://bank-psp.example.com/api/v2"
    TIMEOUT = 30.0  # NPCI requires response within 30 seconds
    MAX_RETRIES = 3

    async def initiate_debit(
        self,
        transaction_id: str,
        sender_account: str,
        amount: float,
        receiver_account: str
    ) -> dict:
        """
        Send debit request to sponsor bank
        Returns immediately with PSP reference ID
        Actual status comes via webhook
        """
        payload = {
            "txn_id": transaction_id,
            "payer_vpa": sender_account,
            "payee_vpa": receiver_account,
            "amount": amount,
            "currency": "INR",
            "callback_url": f"https://fraudnova.com/api/psp/webhook/{transaction_id}"
        }

        async with httpx.AsyncClient(timeout=self.TIMEOUT) as client:
            try:
                response = await client.post(
                    f"{self.PSP_BASE_URL}/debit",
                    json=payload,
                    headers=self._get_auth_headers()
                )

                if response.status_code == 202:  # Accepted
                    return {
                        "status": "PENDING",
                        "psp_reference_id": response.json()["reference_id"],
                        "expected_settlement": response.json().get("eta_seconds", 30)
                    }
                elif response.status_code == 200:  # Immediate success
                    return {
                        "status": "SUCCESS",
                        "psp_reference_id": response.json()["reference_id"]
                    }
                else:
                    raise Exception(f"PSP returned {response.status_code}")

            except httpx.TimeoutException:
                # Schedule retry
                self._schedule_retry(transaction_id, payload)
                return {"status": "RETRY_SCHEDULED"}

            except Exception as e:
                return {"status": "FAILED", "error": str(e)}

    @celery_app.task(bind=True, max_retries=3)
    def _schedule_retry(self, transaction_id: str, payload: dict):
        """Celery task for retry with exponential backoff"""
        try:
            result = asyncio.run(self.initiate_debit(**payload))
            return result
        except Exception as exc:
            raise self.retry(exc=exc, countdown=2 ** self.request.retries)

    def _get_auth_headers(self) -> dict:
        """Generate PSP authentication headers (replace with actual implementation)"""
        return {
            "Authorization": "Bearer <PSP_API_KEY>",
            "X-Client-Id": "FRAUDNOVA_PSP_ID"
        }

@app.post("/webhook/{transaction_id}")
async def psp_webhook(transaction_id: str, payload: dict):
    """
    Receives async status updates from PSP
    Updates transaction status in database
    """
    status_map = {
        "SUCCESS": "SUCCESS",
        "FAILED": "FAILED",
        "DECLINED": "FAILED"
    }

    new_status = status_map.get(payload["status"], "PENDING")

    await db.execute(
        """
        UPDATE transactions
        SET status = :status, psp_reference_id = :ref, updated_at = NOW()
        WHERE id = :txn_id
        """,
        {
            "status": new_status,
            "ref": payload["psp_reference_id"],
            "txn_id": transaction_id
        }
    )

    # Trigger notification to user
    await send_transaction_notification(transaction_id, new_status)

    return {"received": True}
