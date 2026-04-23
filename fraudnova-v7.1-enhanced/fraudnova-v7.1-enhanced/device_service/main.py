# device_service/main.py
from fastapi import FastAPI, HTTPException
import hashlib

app = FastAPI(title="Device Binding Service")

class DeviceBindingService:
    async def validate_device(
        self,
        vpa: str,
        device_id: str,
        sim_id: str,
        device_fingerprint: str
    ) -> dict:
        """
        Validates device identity against registered device
        Blocks if:
        - SIM mismatch
        - Device is rooted/jailbroken
        - Fingerprint mismatch
        """
        # Get registered device
        registered_device = await db.fetchone(
            """
            SELECT * FROM device_identity
            WHERE user_vpa = :vpa AND is_trusted = TRUE
            ORDER BY last_used_at DESC LIMIT 1
            """,
            {"vpa": vpa}
        )

        if not registered_device:
            return {
                "is_valid": False,
                "reason": "No trusted device registered",
                "action": "REQUIRE_DEVICE_REGISTRATION"
            }

        # Check SIM binding
        if registered_device['sim_id'] != sim_id:
            await self._create_security_alert(
                vpa=vpa,
                alert_type="SIM_MISMATCH",
                details=f"Expected {registered_device['sim_id']}, got {sim_id}"
            )
            return {
                "is_valid": False,
                "reason": "SIM card mismatch detected",
                "action": "BLOCK_AND_VERIFY"
            }

        # Check device fingerprint
        if registered_device['device_fingerprint'] != device_fingerprint:
            return {
                "is_valid": False,
                "reason": "Device fingerprint changed",
                "action": "REQUIRE_RE_AUTHENTICATION"
            }

        # Check for rooted device
        if self._is_device_compromised(device_fingerprint):
            await db.execute(
                """
                UPDATE device_identity
                SET is_rooted = TRUE, risk_score = 100
                WHERE user_vpa = :vpa AND device_id = :device_id
                """,
                {"vpa": vpa, "device_id": device_id}
            )
            return {
                "is_valid": False,
                "reason": "Device is rooted/jailbroken",
                "action": "BLOCK_PERMANENTLY"
            }

        # Update last used timestamp
        await db.execute(
            """
            UPDATE device_identity
            SET last_used_at = NOW()
            WHERE user_vpa = :vpa AND device_id = :device_id
            """,
            {"vpa": vpa, "device_id": device_id}
        )

        return {
            "is_valid": True,
            "device_risk_score": registered_device['risk_score'],
            "last_verified": registered_device['last_used_at']
        }

    def _is_device_compromised(self, fingerprint: str) -> bool:
        """
        Check for signs of rooted/jailbroken device
        (Simplified - actual implementation would check multiple signals)
        """
        # Blacklisted fingerprints (known emulators, rooted devices)
        blacklisted = redis_client.sismember("device:blacklist", fingerprint)
        return blacklisted

    async def _create_security_alert(self, vpa: str, alert_type: str, details: str):
        """Log security alert to fraud_alerts table"""
        await db.execute(
            """
            INSERT INTO fraud_alerts (user_vpa, alert_type, severity, triggered_rules)
            VALUES (:vpa, :alert_type, 'HIGH', ARRAY[:details])
            """,
            {"vpa": vpa, "alert_type": alert_type, "details": details}
        )


@app.post("/bind-device")
async def bind_new_device(
    vpa: str,
    device_id: str,
    sim_id: str,
    otp: str  # Sent to registered mobile
):
    """
    Initial device registration flow
    Requires OTP verification
    """
    # Verify OTP
    if not await verify_otp(vpa, otp):
        raise HTTPException(403, "Invalid OTP")

    # Generate device fingerprint
    fingerprint = hashlib.sha256(
        f"{device_id}{sim_id}{get_device_properties()}".encode()
    ).hexdigest()

    # Register device
    await db.execute(
        """
        INSERT INTO device_identity
        (user_vpa, device_id, sim_id, device_fingerprint, is_trusted)
        VALUES (:vpa, :device_id, :sim_id, :fingerprint, TRUE)
        """,
        {
            "vpa": vpa,
            "device_id": device_id,
            "sim_id": sim_id,
            "fingerprint": fingerprint
        }
    )

    return {"status": "Device registered successfully"}


@app.post("/validate")
async def validate_device_endpoint(payload: dict):
    """Validate device for incoming transaction"""
    service = DeviceBindingService()
    return await service.validate_device(
        vpa=payload["vpa"],
        device_id=payload["device_id"],
        sim_id=payload.get("sim_id", ""),
        device_fingerprint=payload.get("device_fingerprint", "")
    )
