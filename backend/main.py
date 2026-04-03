from fastapi import FastAPI, WebSocket, WebSocketDisconnect, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import asyncio
import json
from datetime import datetime

from database import get_db, AnomalyRecord
from data_generator import generate_datapoint
from models.predictor import predictor
from websocket_manager import manager

app = FastAPI(title="NeuralGuard AI", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def root():
    return {"status": "NeuralGuard AI is running 🚀"}

@app.get("/api/history")
def get_history(limit: int = 50, db: Session = Depends(get_db)):
    records = db.query(AnomalyRecord).order_by(
        AnomalyRecord.timestamp.desc()
    ).limit(limit).all()
    return [
        {
            "id": r.id,
            "timestamp": r.timestamp.isoformat(),
            "value": r.value,
            "prediction": r.prediction,
            "score": r.score,
            "confidence": r.confidence
        }
        for r in reversed(records)
    ]

@app.get("/api/stats")
def get_stats(db: Session = Depends(get_db)):
    total = db.query(AnomalyRecord).count()
    anomalies = db.query(AnomalyRecord).filter(
        AnomalyRecord.prediction == "anomaly"
    ).count()
    return {
        "total_processed": total,
        "anomalies_detected": anomalies,
        "normal_count": total - anomalies,
        "anomaly_rate": round((anomalies / total * 100) if total > 0 else 0, 2),
        "model_status": "loaded" if predictor.model_loaded else "rule-based"
    }

@app.websocket("/ws/stream")
async def websocket_stream(websocket: WebSocket, db: Session = Depends(get_db)):
    await manager.connect(websocket)
    try:
        while True:
            # Generate new data point
            datapoint = generate_datapoint()
            result = predictor.predict(datapoint)

            # Save to database
            record = AnomalyRecord(
                timestamp=datetime.utcnow(),
                value=datapoint["value"],
                prediction=result["prediction"],
                score=result["score"],
                confidence=result["confidence"]
            )
            db.add(record)
            db.commit()

            # Build payload
            payload = {**datapoint, **result, "id": record.id}

            # Broadcast to all connected clients
            await manager.broadcast(payload)

            await asyncio.sleep(1.5)  # Send every 1.5 seconds
    except WebSocketDisconnect:
        manager.disconnect(websocket)
