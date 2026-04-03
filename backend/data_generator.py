import numpy as np
import random
from datetime import datetime

def generate_datapoint():
    """Simulates real-time sensor/server/financial data"""
    base_value = np.random.normal(50, 10)
    
    # 10% chance of injecting an anomaly
    if random.random() < 0.1:
        anomaly_spike = random.choice([
            base_value + random.uniform(40, 80),  # spike up
            base_value - random.uniform(30, 60),  # spike down
        ])
        return {
            "timestamp": datetime.utcnow().isoformat(),
            "value": round(anomaly_spike, 3),
            "cpu": round(random.uniform(85, 100), 2),
            "memory": round(random.uniform(80, 98), 2),
            "network": round(random.uniform(900, 1000), 2),
            "is_injected_anomaly": True
        }
    
    return {
        "timestamp": datetime.utcnow().isoformat(),
        "value": round(base_value, 3),
        "cpu": round(random.uniform(20, 60), 2),
        "memory": round(random.uniform(30, 65), 2),
        "network": round(random.uniform(10, 200), 2),
        "is_injected_anomaly": False
    }
