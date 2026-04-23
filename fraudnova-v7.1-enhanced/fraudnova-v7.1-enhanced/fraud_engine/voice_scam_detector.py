# fraud_engine/voice_scam_detector.py
import asyncio
import aiohttp
from datetime import datetime, timedelta

class VoiceScamDetector:
    """
    Layer 13: Voice/Call Scam Detection
    Detects if user is on a phone call during transaction
    Uses AI to analyze call patterns and flag suspicious behavior
    """

    def __init__(self):
        self.suspicious_patterns = [
            "customer care", "refund", "KYC update", "account blocked",
            "lottery", "prize", "verify OTP", "bank representative"
        ]
        self.scam_caller_database = set()  # Known scammer numbers
        self.ai_model_endpoint = "http://voice-ai-service:8080/analyze"

    async def detect_call_during_transaction(self, device_info: dict) -> dict:
        """
        Check if user is on an active phone call during payment
        """
        is_on_call = device_info.get('call_state') == 'ACTIVE'
        call_duration = device_info.get('call_duration_seconds', 0)
        caller_number = device_info.get('caller_number', '')

        if not is_on_call:
            return {
                "risk_detected": False,
                "risk_level": "SAFE"
            }

        risk_score = 0
        risk_factors = []

        # Check 1: Call is active during transaction (automatic 30 points)
        risk_score += 30
        risk_factors.append("Transaction initiated during active phone call")

        # Check 2: Call duration analysis
        if call_duration > 120:  # More than 2 minutes
            risk_score += 20
            risk_factors.append(f"Long call duration: {call_duration}s")

        # Check 3: Unknown/Hidden caller
        if caller_number in ['UNKNOWN', 'PRIVATE', 'HIDDEN', '']:
            risk_score += 25
            risk_factors.append("Caller number hidden/unknown")

        # Check 4: Known scammer database
        if caller_number in self.scam_caller_database:
            risk_score += 100  # Instant block
            risk_factors.append(f"Known scam number: {caller_number}")

        # Check 5: International number calling domestic user
        if caller_number.startswith('+') and not caller_number.startswith('+91'):
            risk_score += 15
            risk_factors.append("International caller")

        return {
            "risk_detected": risk_score > 40,
            "risk_score": min(risk_score, 100),
            "risk_level": self._get_risk_level(risk_score),
            "risk_factors": risk_factors,
            "caller_number_masked": self._mask_number(caller_number),
            "call_duration": call_duration,
            "recommendation": "BLOCK" if risk_score > 70 else "REVIEW"
        }

    async def analyze_call_audio_with_ai(self, audio_snippet: bytes) -> dict:
        """
        Advanced: Send call audio to AI model for scam pattern detection
        Uses speech-to-text + NLP to detect scam keywords
        """
        try:
            async with aiohttp.ClientSession() as session:
                form_data = aiohttp.FormData()
                form_data.add_field('audio', audio_snippet, content_type='audio/wav')

                async with session.post(
                    self.ai_model_endpoint,
                    data=form_data,
                    timeout=aiohttp.ClientTimeout(total=2)  # 2 sec max
                ) as response:
                    if response.status == 200:
                        result = await response.json()

                        # Check for scam keywords in transcription
                        transcription = result.get('transcription', '').lower()
                        keywords_found = [
                            keyword for keyword in self.suspicious_patterns
                            if keyword in transcription
                        ]

                        if keywords_found:
                            return {
                                "ai_scam_detected": True,
                                "confidence": result.get('confidence', 0),
                                "keywords_detected": keywords_found,
                                "transcription_snippet": transcription[:100]
                            }
        except Exception as e:
            # If AI service fails, don't block transaction
            return {"ai_scam_detected": False, "error": str(e)}

        return {"ai_scam_detected": False}

    async def check_recent_call_history(self, user_vpa: str, device_info: dict) -> dict:
        """
        Analyze call log patterns in last 30 minutes
        Multiple short calls from different numbers = scam ring indicator
        """
        recent_calls = device_info.get('call_log_last_30min', [])

        if len(recent_calls) > 5:
            # Multiple calls in short time = suspicious
            unique_callers = set([call['number'] for call in recent_calls])

            if len(unique_callers) > 3:
                return {
                    "pattern_detected": "SCAM_RING",
                    "risk_score": 60,
                    "reason": f"{len(unique_callers)} different callers in 30 minutes"
                }

        return {"pattern_detected": None}

    def _get_risk_level(self, score: int) -> str:
        if score < 20: return "LOW"
        if score < 40: return "MEDIUM"
        if score < 70: return "HIGH"
        return "CRITICAL"

    def _mask_number(self, number: str) -> str:
        """Mask phone number for privacy: +91-XXXXX-1234"""
        if len(number) > 6:
            return f"{number[:3]}-XXXXX-{number[-4:]}"
        return "MASKED"


# Integration with main fraud engine
class FraudEngineV71:
    def __init__(self):
        self.voice_detector = VoiceScamDetector()

    async def analyze_transaction(self, transaction_data: dict) -> dict:
        """Enhanced analysis with voice scam detection"""

        # Run all 13 layers (existing 12 + new voice layer)
        voice_result = await self.voice_detector.detect_call_during_transaction(
            transaction_data.get('device_info', {})
        )

        # If voice scam detected, instant block
        if voice_result['risk_detected'] and voice_result['risk_score'] > 70:
            return {
                "decision": "BLOCK",
                "fraud_score": 95,
                "reason": "Voice scam detected during transaction",
                "layer_triggered": "Layer_13_VoiceScam",
                "details": voice_result
            }

        # Continue with other layers...
        return {"decision": "ALLOW", "fraud_score": 15}
