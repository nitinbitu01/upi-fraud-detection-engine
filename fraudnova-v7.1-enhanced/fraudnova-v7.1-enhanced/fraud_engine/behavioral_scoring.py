# fraud_engine/behavioral_scoring.py
import numpy as np

class BehavioralRiskScorer:
    async def calculate_user_risk_profile(self, vpa: str) -> dict:
        """
        Maintain dynamic risk score based on:
        - Device change frequency
        - Location anomalies
        - Transaction pattern changes
        - Failed PIN attempts
        - SIM changes
        """
        # Get user history
        user_data = await db.fetchone(
            """
            SELECT
                COUNT(DISTINCT device_id) as device_changes,
                COUNT(DISTINCT ST_SnapToGrid(gps_location, 0.01)) as location_count,
                AVG(amount) as avg_amount,
                STDDEV(amount) as std_amount,
                COUNT(CASE WHEN status = 'FAILED' THEN 1 END) as failed_count,
                COUNT(*) as total_txns
            FROM transactions t
            JOIN device_identity d ON t.sender_vpa = d.user_vpa
            WHERE t.sender_vpa = :vpa
            AND t.created_at > NOW() - INTERVAL '30 days'
            """,
            {"vpa": vpa}
        )

        risk_score = 0
        risk_factors = []

        # Device change penalty (max 25 points)
        if user_data['device_changes'] > 3:
            device_risk = min(25, user_data['device_changes'] * 5)
            risk_score += device_risk
            risk_factors.append(f"Multiple device changes: {user_data['device_changes']}")

        # Location anomaly (max 20 points)
        if user_data['location_count'] > 10:
            location_risk = min(20, (user_data['location_count'] - 10) * 2)
            risk_score += location_risk
            risk_factors.append(f"High location variance: {user_data['location_count']} cities")

        # Failed transaction ratio (max 30 points)
        if user_data['total_txns'] > 0:
            fail_ratio = user_data['failed_count'] / user_data['total_txns']
            if fail_ratio > 0.3:
                risk_score += 30
                risk_factors.append(f"High failure rate: {fail_ratio*100:.1f}%")

        # SIM change check (max 25 points)
        sim_changes = await db.fetchval(
            """
            SELECT COUNT(DISTINCT sim_id) FROM device_identity
            WHERE user_vpa = :vpa
            AND registered_at > NOW() - INTERVAL '30 days'
            """,
            {"vpa": vpa}
        )

        if sim_changes > 1:
            risk_score += 25
            risk_factors.append(f"Recent SIM changes: {sim_changes}")

        return {
            "risk_score": min(100, risk_score),
            "risk_level": self._get_risk_level(risk_score),
            "risk_factors": risk_factors,
            "profile_data": user_data
        }

    def _get_risk_level(self, score: int) -> str:
        if score < 20: return "LOW"
        if score < 40: return "MEDIUM"
        if score < 70: return "HIGH"
        return "CRITICAL"
