import numpy as np
import pandas as pd
from sklearn.ensemble import IsolationForest
import joblib
import os

print("🧠 Training Isolation Forest for Anomaly Detection...")

# Generate synthetic training data (replace with real CSV later)
np.random.seed(42)
n_samples = 5000

normal_data = np.column_stack([
    np.random.normal(50, 10, n_samples),     # value
    np.random.normal(40, 15, n_samples),     # cpu
    np.random.normal(50, 12, n_samples),     # memory
    np.random.normal(100, 50, n_samples),    # network
])

# Add some anomalies for variety
anomaly_data = np.column_stack([
    np.random.uniform(100, 150, 200),
    np.random.uniform(85, 100, 200),
    np.random.uniform(80, 100, 200),
    np.random.uniform(800, 1000, 200),
])

X_train = np.vstack([normal_data, anomaly_data])

# Train model
model = IsolationForest(
    n_estimators=200,
    contamination=0.05,  # 5% expected anomaly rate
    random_state=42,
    n_jobs=-1
)
model.fit(X_train)

# Save model
save_path = "../backend/models/saved"
os.makedirs(save_path, exist_ok=True)
joblib.dump(model, os.path.join(save_path, "isolation_forest.pkl"))

print("✅ Model trained and saved to backend/models/saved/isolation_forest.pkl")
print(f"   Training samples: {len(X_train)}")
print(f"   Model parameters: {model.get_params()}")
