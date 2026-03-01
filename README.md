# BlackForge AI – Data Poisoning & Model Security Platform v2.0

A fully local, cyber-themed AI security dashboard for detecting, scoring and mitigating
machine-learning dataset poisoning attacks.

---

## Architecture

```
.
├── backend/                  # Python 3.11 · FastAPI · SQLite
│   ├── app/
│   │   ├── main.py           # FastAPI app entry-point
│   │   ├── config.py         # Pydantic-settings config
│   │   ├── database.py       # SQLAlchemy ORM + SQLite
│   │   ├── models/schemas.py # Pydantic request/response schemas
│   │   ├── routers/          # upload · detection · purification · audit · dashboard
│   │   └── services/         # profiling · detection · risk_scoring · purification
│   ├── data/                 # Auto-created; stores uploaded + purified CSVs
│   ├── tests/                # pytest test suite
│   └── requirements.txt
└── frontend/                 # Next.js 14 · TypeScript · TailwindCSS · Recharts
    └── src/
        ├── app/              # Next.js app router
        ├── components/       # Sidebar · TopBar · Charts · Views
        ├── lib/api.ts        # Axios API client
        └── types/            # Shared TypeScript types
```

---

## Quick Start

### 1 · Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload
# API available at http://localhost:8000
# Swagger UI   at http://localhost:8000/docs
```

### 2 · Frontend

```bash
cd frontend
npm install
npm run dev
# Dashboard at http://localhost:3000
```

---

## Detection Pipeline

| Stage | Methods |
|-------|---------|
| Anomaly detection | Isolation Forest · Local Outlier Factor · Z-score |
| Label integrity | Cleanlab · kNN label consistency |
| Training analysis | LightGBM baseline · train/val accuracy · generalisation gap |
| Influence analysis | Gradient norm proxy · influence skew |
| Distribution shift | Wasserstein distance |

### Risk Score Formula

```
risk_score = (0.20 × anomaly_rate
            + 0.20 × label_error_rate
            + 0.15 × generalisation_gap
            + 0.15 × loss_variance
            + 0.15 × influence_skew
            + 0.15 × distribution_shift) × 100
```

Risk levels: **LOW** < 35 ≤ **MEDIUM** < 65 ≤ **HIGH**

---

## Running Tests

```bash
cd backend
pytest tests/ -v
```

---

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/upload-dataset` | Upload CSV/Excel dataset |
| GET | `/api/profile/{id}` | Get data profile |
| POST | `/api/detect/{id}` | Run poisoning detection |
| GET | `/api/detect/results/{id}` | Get latest detection result |
| POST | `/api/purify/{id}` | Purify dataset |
| GET | `/api/purify/download/{filename}` | Download purified CSV |
| GET | `/api/audit-logs` | Get audit log entries |
| GET | `/api/dashboard/stats` | Get dashboard statistics |
| GET | `/health` | Health check |
