# fraud_engine/screen_share_detector.py
import psutil

class ScreenShareDetector:
    RISKY_APPS = [
        "anydesk", "teamviewer", "chrome.exe --remote-debugging",
        "rustdesk", "quicksupport", "supremo"
    ]

    async def detect_from_device_info(self, device_info: dict) -> dict:
        """
        Check if screen-sharing apps are running.
        Mobile: Check installed apps list
        """
        running_apps = device_info.get("running_apps", [])
        accessibility_services = device_info.get("accessibility_services", [])

        detected_risks = []

        for app in running_apps:
            if any(risky in app.lower() for risky in self.RISKY_APPS):
                detected_risks.append(app)

        # Check for accessibility service abuse (common in fraud)
        suspicious_services = [s for s in accessibility_services
                                if s not in device_info.get("whitelisted_services", [])]

        if detected_risks or suspicious_services:
            return {
                "screen_share_detected": True,
                "detected_apps": detected_risks,
                "suspicious_accessibility": suspicious_services,
                "risk_level": "CRITICAL",
                "action": "BLOCK"
            }

        return {"screen_share_detected": False}
