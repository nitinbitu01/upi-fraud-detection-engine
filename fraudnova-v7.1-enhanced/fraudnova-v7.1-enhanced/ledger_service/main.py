# ledger_service/main.py
from fastapi import FastAPI, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
import hashlib
from decimal import Decimal

app = FastAPI(title="Ledger Service")

class DoubleEntryLedger:
    async def create_ledger_entries(
        self,
        session: AsyncSession,
        transaction_id: str,
        sender_vpa: str,
        receiver_vpa: str,
        amount: Decimal
    ):
        """
        CRITICAL: Implements double-entry bookkeeping
        Every transaction creates exactly 2 entries:
        1. DEBIT from sender
        2. CREDIT to receiver

        Both must succeed or both must fail (ACID)
        """
        try:
            # Get previous hash for hash chain
            prev_hash = await self._get_last_hash(session)

            # Create DEBIT entry
            debit_entry = await self._create_entry(
                session=session,
                transaction_id=transaction_id,
                entry_type="DEBIT",
                account_vpa=sender_vpa,
                amount=amount,
                prev_hash=prev_hash
            )

            # Create CREDIT entry
            credit_entry = await self._create_entry(
                session=session,
                transaction_id=transaction_id,
                entry_type="CREDIT",
                account_vpa=receiver_vpa,
                amount=amount,
                prev_hash=debit_entry['hash_chain']
            )

            # Verify ledger balance
            await self._verify_ledger_integrity(session, transaction_id)

            await session.commit()

            return {
                "ledger_id": transaction_id,
                "debit_entry_id": debit_entry['id'],
                "credit_entry_id": credit_entry['id'],
                "status": "SUCCESS"
            }

        except Exception as e:
            await session.rollback()
            raise HTTPException(500, f"Ledger entry failed: {str(e)}")

    async def _create_entry(
        self,
        session: AsyncSession,
        transaction_id: str,
        entry_type: str,
        account_vpa: str,
        amount: Decimal,
        prev_hash: str
    ) -> dict:
        """Create single ledger entry with hash chain"""

        # Get current balance
        current_balance = await self._get_balance(session, account_vpa)

        # Calculate new balance
        if entry_type == "DEBIT":
            new_balance = current_balance - amount
            if new_balance < 0:
                raise HTTPException(400, "Insufficient balance")
        else:  # CREDIT
            new_balance = current_balance + amount

        # Create hash chain
        entry_data = f"{transaction_id}{entry_type}{account_vpa}{amount}{new_balance}{prev_hash}"
        hash_chain = hashlib.sha256(entry_data.encode()).hexdigest()

        # Insert entry
        result = await session.execute(
            """
            INSERT INTO ledger_entries
            (transaction_id, entry_type, account_vpa, amount, balance_after, hash_chain)
            VALUES (:txn_id, :type, :vpa, :amt, :balance, :hash)
            RETURNING id, hash_chain
            """,
            {
                "txn_id": transaction_id,
                "type": entry_type,
                "vpa": account_vpa,
                "amt": amount,
                "balance": new_balance,
                "hash": hash_chain
            }
        )

        return result.fetchone()

    async def _verify_ledger_integrity(self, session: AsyncSession, transaction_id: str):
        """Verify that debit and credit entries balance"""
        result = await session.execute(
            """
            SELECT
                SUM(CASE WHEN entry_type = 'DEBIT' THEN amount ELSE 0 END) as total_debits,
                SUM(CASE WHEN entry_type = 'CREDIT' THEN amount ELSE 0 END) as total_credits
            FROM ledger_entries
            WHERE transaction_id = :txn_id
            """,
            {"txn_id": transaction_id}
        )

        row = result.fetchone()

        if row['total_debits'] != row['total_credits']:
            raise Exception("Ledger integrity violation: Debits != Credits")

    async def _get_last_hash(self, session: AsyncSession) -> str:
        """Get the last hash in the chain"""
        result = await session.execute(
            "SELECT hash_chain FROM ledger_entries ORDER BY id DESC LIMIT 1"
        )
        row = result.fetchone()
        return row['hash_chain'] if row else "GENESIS"

    async def _get_balance(self, session: AsyncSession, vpa: str) -> Decimal:
        """Get current balance for a VPA"""
        result = await session.execute(
            """
            SELECT balance_after FROM ledger_entries
            WHERE account_vpa = :vpa
            ORDER BY id DESC LIMIT 1
            """,
            {"vpa": vpa}
        )
        row = result.fetchone()
        return Decimal(str(row['balance_after'])) if row else Decimal("0")
