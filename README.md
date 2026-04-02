# Cello

Cello is a multi-service inventory and finance workspace with:
- A React + Vite frontend dashboard
- An Inventory Intelligence API (Node.js + Express + MongoDB)
- A Finance Engine API (Node.js + Express + MongoDB)
- A Python ML module for inventory demand modeling

## Repository Layout

```text
.
├── frontend/                 # React + Vite UI
├── inventory-intelligence/   # Inventory API + decision engine
├── snu_hacks/                # Finance Engine API
├── restock/inventory_ml/     # Python ML training pipeline
└── *.md                      # Notes and design docs
```

## Prerequisites

- Node.js 18+
- npm
- Python 3.10+
- MongoDB running locally (default URI: `mongodb://localhost:27017/...`)

## Quick Start

1. Start Inventory Intelligence API (`:3000`)

```bash
cd inventory-intelligence
cp .env.example .env
npm install
npm start
```

2. Start Finance Engine API (`:5002`)

```bash
cd snu_hacks
npm install
cat > .env << 'EOF'
PORT=5002
MONGO_URI=mongodb://localhost:27017/finance_engine
EOF
npm run dev
```

3. Start Frontend (`:5173` by default)

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

The frontend Vite proxy is configured to route:
- `/api/inventory` -> `http://localhost:3000`
- `/api/finance` -> `http://localhost:5002`

## Service Health Checks

- Inventory API: `http://localhost:3000/health`
- Finance API: `http://localhost:5002/health`
- Finance service health endpoint: `http://localhost:5002/api/finance/service-health`

## Python ML Module (Optional)

```bash
cd restock/inventory_ml
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python run_training.py
```

## Git Hygiene

This repository ignores local/developer artifacts (for example `node_modules`, virtualenvs, build outputs, logs, and `.env` secrets) using the root `.gitignore`.
