# LifeOS AI

LifeOS AI is a personal life management platform that turns user behavior data into meaningful insight, coaching, and future projections. It combines a React + Tailwind frontend, an Express + MongoDB backend, and a FastAPI ML service to deliver a premium personal-operating-system experience.

## Features

- Daily lifestyle and productivity logging
- Life score and sub-scores
- Goal tracking and progress management
- AI-powered recommendations and daily plan generation
- Future You simulation
- Analytics with 7/30/90 day charts
- Gamification with XP, streaks, and achievements
- Demo mode when AI keys or ML models are unavailable

## Architecture

- frontend/: React 19 + Vite + Tailwind + Recharts
- backend/: Express.js + MongoDB + JWT + bcrypt
- ml-service/: Python + FastAPI + scikit-learn + joblib

## Quick start

### Run with Docker (Recommended)

Run all services (MongoDB, Backend API, FastAPI ML Service, React Frontend) in one command:

```bash
docker compose up --build
```

For live development with code hot-reloading:

```bash
docker compose -f docker-compose.yml -f docker-compose.dev.yml up
```

- **Frontend**: [http://localhost:5173](http://localhost:5173)
- **Backend API**: [http://localhost:5000](http://localhost:5000) (Health: [http://localhost:5000/api/health](http://localhost:5000/api/health))
- **ML Service**: [http://localhost:8000](http://localhost:8000) (Docs: [http://localhost:8000/docs](http://localhost:8000/docs))
- **MongoDB**: `localhost:27017`

To stop the containers:

```bash
docker compose down
```

To stop and remove data volumes:

```bash
docker compose down -v
```

---

### Run Locally (Manual)

### 1) Backend

```bash
cd backend
copy .env.example .env
npm install
npm run dev
```

The backend runs in demo mode without MongoDB. Check it at `http://localhost:5000/api/health`.
If Windows reports that port 5000 is already in use, check the existing process with:

```powershell
Get-NetTCPConnection -LocalPort 5000
```

Stop only the process you recognize as the LifeOS backend, then run `npm run dev` again.

### 2) Frontend

```bash
cd frontend
copy .env.example .env
npm install
npm run dev
```

### 3) ML service

```bash
cd ml-service
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python training/train_models.py
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

## Environment variables

Add values to the relevant `.env` files before running the project.

## API summary

- Auth: `/api/auth/register`, `/api/auth/login`, `/api/auth/me`
- Logs: `/api/logs`
- Goals: `/api/goals`
- Analytics: `/api/analytics/*`
- AI: `/api/ai/*`
- Future You: `/api/future/simulate`
- Achievements: `/api/achievements`

## Notes

This project intentionally supports a demo/fallback mode so the application still runs without API keys or trained models.

## Screenshots

Add screenshots here as the product matures.

## Future improvements

- Add real AI integration with OpenAI and Gemini adapters
- Train models on real usage data
- Add calendar sync and habit reminders
- Introduce mobile app and notifications
