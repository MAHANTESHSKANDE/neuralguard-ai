import joblib
import numpy as np
import os

class AnomalyPredictor:
    def __init__(self):
        model_path = os.path.join(os.path.dirname(__file__), "saved", "isolation_forest.pkl")
        if os.path.exists(model_path):
            self.model = joblib.load(model_path)
            self.model_loaded = True
        else:
            self.model = None
            self.model_loaded = False

    def predict(self, datapoint: dict):
        features = np.array([[
            datapoint["value"],
            datapoint["cpu"],
            datapoint["memory"],
            datapoint["network"]
        ]])

        if not self.model_loaded:
            # Fallback rule-based detection
            score = abs(datapoint["value"] - 50) / 50
            is_anomaly = score > 0.7
            return {
                "prediction": "anomaly" if is_anomaly else "normal",
                "score": round(score, 4),
                "confidence": round(min(score * 100, 99), 2)
            }

        raw_score = self.model.score_samples(features)[0]
        prediction = self.model.predict(features)[0]
        normalized_score = round(1 - (raw_score + 0.5), 4)

        return {
            "prediction": "anomaly" if prediction == -1 else "normal",
            "score": normalized_score,
            "confidence": round(min(abs(raw_score) * 100, 99), 2)
        }

predictor = AnomalyPredictor()
