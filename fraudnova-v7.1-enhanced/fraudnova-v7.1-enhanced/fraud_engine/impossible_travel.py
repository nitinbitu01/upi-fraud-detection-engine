# fraud_engine/impossible_travel.py
from geopy.distance import geodesic
from datetime import datetime, timedelta

class ImpossibleTravelDetector:
    MAX_SPEED_KMH = 900  # Approximate flight speed

    async def check_travel(self, vpa: str, current_location: tuple, current_time: datetime):
        """
        Compare GPS timestamps between consecutive transactions.
        Flag if travel speed exceeds flight threshold.
        """
        # Get last transaction location and time
        last_txn = await db.execute(
            """
            SELECT gps_location, created_at
            FROM transactions
            WHERE sender_vpa = :vpa
            ORDER BY created_at DESC LIMIT 1
            """,
            {"vpa": vpa}
        )

        if not last_txn:
            return {"is_impossible": False}

        last_location = (last_txn['gps_location'][0], last_txn['gps_location'][1])
        time_diff = (current_time - last_txn['created_at']).total_seconds() / 3600  # hours

        distance_km = geodesic(last_location, current_location).km
        speed = distance_km / time_diff if time_diff > 0 else 0

        if speed > self.MAX_SPEED_KMH:
            return {
                "is_impossible": True,
                "distance_km": round(distance_km, 2),
                "time_hours": round(time_diff, 2),
                "speed_kmh": round(speed, 2),
                "risk_level": "CRITICAL"
            }

        return {"is_impossible": False, "speed_kmh": round(speed, 2)}
