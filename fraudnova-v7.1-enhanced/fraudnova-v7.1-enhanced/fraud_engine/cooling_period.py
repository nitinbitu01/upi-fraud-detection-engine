# fraud_engine/cooling_period.py
from datetime import datetime, timedelta

class CoolingPeriodValidator:
    async def check_new_beneficiary_limit(self, sender_vpa: str, receiver_vpa: str, amount: float):
        """
        First transaction to new contact: Max Rs.2000 for 24 hours
        """
        # Check if receiver is new beneficiary
        first_txn_to_receiver = await db.fetchone(
            """
            SELECT created_at FROM transactions
            WHERE sender_vpa = :sender AND receiver_vpa = :receiver
            ORDER BY created_at ASC LIMIT 1
            """,
            {"sender": sender_vpa, "receiver": receiver_vpa}
        )

        if not first_txn_to_receiver:
            # This is the first transaction
            if amount > 2000:
                return {
                    "allowed": False,
                    "reason": "First transaction to new contact limited to Rs.2000",
                    "max_allowed": 2000,
                    "cooling_period_ends": None
                }
        else:
            # Check if cooling period has passed
            first_txn_time = first_txn_to_receiver['created_at']
            if datetime.now() - first_txn_time < timedelta(hours=24):
                if amount > 2000:
                    return {
                        "allowed": False,
                        "reason": "24-hour cooling period active for new contact",
                        "max_allowed": 2000,
                        "cooling_period_ends": first_txn_time + timedelta(hours=24)
                    }

        return {"allowed": True}
