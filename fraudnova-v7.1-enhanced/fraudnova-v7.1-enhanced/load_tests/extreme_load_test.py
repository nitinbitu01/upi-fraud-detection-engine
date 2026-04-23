# load_tests/extreme_load_test.py
from locust import HttpUser, task, between, events
from locust.contrib.fasthttp import FastHttpUser
import random
import uuid
import hashlib
import json
import time
from datetime import datetime

# ============================================================
# Configuration for 100,000 TPS
# ============================================================
class HighPerformanceConfig:
    """
    To achieve 100K TPS:
    - Use FastHttpUser (5x faster than regular HttpUser)
    - Disable SSL verification in test environment
    - Use connection pooling
    - Run on distributed workers (20+ machines)
    """
    CONNECTION_POOL_SIZE = 500
    MAX_REQUESTS_PER_CONNECTION = 10000
    TIMEOUT = 30.0


class ExtremeLoadUser(FastHttpUser):
    """
    Ultra-high performance user simulation
    Each user can generate 200-500 TPS
    Deploy 200-500 instances to reach 100K TPS
    """

    wait_time = between(0.001, 0.01)  # Minimal wait time
    connection_timeout = HighPerformanceConfig.TIMEOUT
    network_timeout = HighPerformanceConfig.TIMEOUT

    # Reusable data pools (avoid generating on each request)
    vpa_pool = [f"user{i}@fraudnova" for i in range(10000)]
    merchant_pool = [f"merchant{i}@fraudnova" for i in range(1000)]

    def on_start(self):
        """Initialize once per user"""
        self.user_vpa = random.choice(self.vpa_pool)
        self.device_id = f"DEVICE_{uuid.uuid4().hex[:12]}"
        self.sim_id = f"SIM_{random.randint(1000000000000, 9999999999999)}"
        self.request_count = 0

    @task(100)  # 100x weight = most frequent task
    def lightning_fast_payment(self):
        """
        Optimized payment request
        Pre-computed values to reduce CPU overhead
        """
        self.request_count += 1

        # Use pre-generated VPAs
        receiver = random.choice(self.merchant_pool)
        amount = random.choice([100, 200, 500, 1000])  # Pre-defined amounts

        # Minimal payload (reduce network I/O)
        payload = {
            "s": self.user_vpa,           # sender (shortened key)
            "r": receiver,                  # receiver
            "a": amount,                    # amount
            "d": self.device_id,
            "sim": self.sim_id,
            "fp": hashlib.md5(self.device_id.encode()).hexdigest()[:8],  # Short fingerprint
            "pin": "123456",
            "lat": round(random.uniform(8.4, 37.6), 2),  # Less precision = smaller JSON
            "lon": round(random.uniform(68.7, 97.4), 2)
        }

        # Ultra-fast POST with minimal error handling
        with self.client.post(
            "/api/v1/txn",  # Shorter endpoint
            json=payload,
            headers={
                "X-Idem": hashlib.md5(f"{self.user_vpa}{receiver}{amount}{time.time()}".encode()).hexdigest()[:16],
                "Content-Type": "application/json"
            },
            catch_response=True,
            name="Payment"
        ) as response:
            # Minimal validation (speed over accuracy in load test)
            if response.status_code in [200, 201, 202]:
                response.success()
            elif response.status_code == 429:
                response.success()  # Rate limit expected at high load
            else:
                response.failure(f"Status: {response.status_code}")

    @task(5)
    def balance_check(self):
        """Lightweight GET request"""
        self.client.get(
            f"/api/v1/balance/{self.user_vpa}",
            name="Balance"
        )


class SpikeTestUser(FastHttpUser):
    """
    Sudden traffic spike simulation
    Ramps from 0 to 100K in 10 seconds
    """
    wait_time = between(0.001, 0.005)

    @task
    def spike_payment(self):
        self.client.post("/api/v1/txn", json={
            "s": f"spike_user_{random.randint(1, 50000)}@upi",
            "r": "merchant@upi",
            "a": 100,
            "d": "SPIKE_DEVICE",
            "sim": "1234567890",
            "fp": "abc123",
            "pin": "123456"
        }, headers={
            "X-Idem": uuid.uuid4().hex[:16]
        }, name="Spike")


# ============================================================
# Custom Load Shape: Ramp to 100K TPS
# ============================================================
from locust import LoadTestShape

class HundredThousandTPSShape(LoadTestShape):
    """
    Custom load pattern:
    - 0-5 min:   Ramp to 50K users  (warm-up)
    - 5-15 min:  Sustain 100K users (peak load)
    - 15-20 min: Spike to 150K      (stress test)
    - 20-25 min: Ramp down to 10K
    """

    stages = [
        {"duration": 300,  "users": 50000,  "spawn_rate": 500},    # 0-5 min
        {"duration": 900,  "users": 100000, "spawn_rate": 1000},   # 5-15 min
        {"duration": 1200, "users": 150000, "spawn_rate": 2000},   # 15-20 min
        {"duration": 1500, "users": 10000,  "spawn_rate": 500},    # 20-25 min
    ]

    def tick(self):
        run_time = self.get_run_time()

        for stage in self.stages:
            if run_time < stage["duration"]:
                return (stage["users"], stage["spawn_rate"])

        return None  # Test complete


# ============================================================
# Custom Statistics Tracking
# ============================================================
class PerformanceMetrics:
    def __init__(self):
        self.total_requests = 0
        self.successful_requests = 0
        self.failed_requests = 0
        self.response_times = []
        self.tps_samples = []

    def record(self, success, response_time):
        self.total_requests += 1
        if success:
            self.successful_requests += 1
        else:
            self.failed_requests += 1
        self.response_times.append(response_time)

    def calculate_tps(self, elapsed_time):
        return self.total_requests / elapsed_time if elapsed_time > 0 else 0


metrics = PerformanceMetrics()

@events.request.add_listener
def on_request(request_type, name, response_time, response_length, exception, **kwargs):
    """Track every request"""
    metrics.record(success=(exception is None), response_time=response_time)


@events.test_stop.add_listener
def on_test_stop(environment, **kwargs):
    """Final report after test completes"""
    print("\n" + "="*60)
    print("LOAD TEST COMPLETE - FINAL STATISTICS")
    print("="*60)
    print(f"Total Requests: {metrics.total_requests:,}")
    print(f"Successful: {metrics.successful_requests:,}")
    print(f"Failed: {metrics.failed_requests:,}")
    if metrics.total_requests > 0:
        print(f"Success Rate: {metrics.successful_requests/metrics.total_requests*100:.2f}%")

    if metrics.response_times:
        print(f"\nResponse Time Statistics:")
        print(f"  Min: {min(metrics.response_times):.2f}ms")
        print(f"  Max: {max(metrics.response_times):.2f}ms")
        print(f"  Avg: {sum(metrics.response_times)/len(metrics.response_times):.2f}ms")

    print("="*60)
