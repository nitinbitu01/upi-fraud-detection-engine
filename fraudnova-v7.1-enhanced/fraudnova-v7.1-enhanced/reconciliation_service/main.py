# reconciliation_service/main.py
from celery import Celery
from celery.schedules import crontab
import pandas as pd

celery_app = Celery('reconciliation', broker='redis://redis:6379/0')

@celery_app.task
def daily_reconciliation():
    """
    Runs every day at 2 AM
    Matches internal ledger vs PSP bank statements
    """
    # Step 1: Get yesterday's transactions from ledger
    ledger_data = pd.read_sql(
        """
        SELECT
            transaction_id,
            SUM(CASE WHEN entry_type = 'DEBIT' THEN amount ELSE -amount END) as net_amount
        FROM ledger_entries
        WHERE DATE(timestamp) = CURRENT_DATE - 1
        GROUP BY transaction_id
        """,
        con=db_connection
    )

    # Step 2: Get PSP settlement report
    psp_data = fetch_psp_settlement_report(date=yesterday)

    # Step 3: Match transactions
    merged = ledger_data.merge(
        psp_data,
        on='transaction_id',
        how='outer',
        indicator=True,
        suffixes=('_ledger', '_psp')
    )

    # Step 4: Identify mismatches
    mismatches = merged[
        (merged['_merge'] != 'both') |
        (abs(merged['net_amount_ledger'] - merged['net_amount_psp']) > 0.01)
    ]

    if not mismatches.empty:
        # Create reconciliation alerts
        for _, row in mismatches.iterrows():
            create_reconciliation_alert(
                transaction_id=row['transaction_id'],
                ledger_amount=row.get('net_amount_ledger'),
                psp_amount=row.get('net_amount_psp'),
                mismatch_type=row['_merge']
            )

    # Step 5: Generate daily report
    report = {
        "date": yesterday,
        "total_transactions": len(merged),
        "matched": len(merged[merged['_merge'] == 'both']),
        "missing_in_psp": len(merged[merged['_merge'] == 'left_only']),
        "missing_in_ledger": len(merged[merged['_merge'] == 'right_only']),
        "amount_mismatches": len(mismatches)
    }

    # Send to compliance team
    send_reconciliation_report(report)

    return report

# Schedule
celery_app.conf.beat_schedule = {
    'daily-reconciliation': {
        'task': 'reconciliation_service.daily_reconciliation',
        'schedule': crontab(hour=2, minute=0),
    },
}
