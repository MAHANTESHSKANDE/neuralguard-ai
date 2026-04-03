🧠 NeuralGuard AI — Real-Time Anomaly Detection System

A production-grade AI system that detects anomalies in real-time data streams and predicts failures using machine learning.

🚀 Features
📡 Real-time data streaming (WebSockets)
🤖 Multiple ML models (Isolation Forest, LSTM)
⚡ Live anomaly detection
📊 Interactive dashboard (React + Charts)
🔄 Auto model retraining pipeline
🗄️ Database storage for historical analysis
🛠️ Tech Stack
Backend
FastAPI
WebSockets
Scikit-learn
TensorFlow / Keras
SQLAlchemy
Frontend
React (Vite)
Recharts
Framer Motion
Database
SQLite / PostgreSQL
📁 Project Structure
neuralguard-ai/
│
├── backend/
├── frontend/
├── training/
├── README.md
⚙️ Installation Guide
1️⃣ Clone Repository
git clone https://github.com/MAHANTESHSKANDE/neuralguard-ai.git
cd neuralguard-ai
2️⃣ Backend Setup
python -m venv venv
venv\Scripts\activate   # Windows

pip install fastapi uvicorn websockets scikit-learn tensorflow xgboost pandas numpy sqlalchemy joblib
3️⃣ Train Model
cd training
python train_all.py
4️⃣ Run Backend
cd ../backend
uvicorn main:app --reload --port 8000
5️⃣ Frontend Setup
cd ../frontend
npm install
6️⃣ Run Frontend
npm run dev

👉 Open: http://localhost:5173

🧠 Machine Learning Models
Isolation Forest → anomaly detection
LSTM → time-series prediction
XGBoost → advanced classification
📡 Real-Time System
WebSocket-based live streaming
Continuous anomaly monitoring
Auto database logging
