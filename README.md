# LifeOS AI — Intelligent Personal Operating System

> **"Understand your past. Control your present. Engineer your future."**

LifeOS AI is a personal operating system and life management platform that tracks user activities, analyses behavioral trends, forecasts future outcomes, and provides personalized recommendations. It is built as a dark-first SaaS command centre for optimizing daily performance across all life dimensions.

---

## 1. System Architecture

```mermaid
graph TD
    Client[React 19 + Vite + Tailwind Frontend<br/>:5173] -->|REST + SSE| Server[Express.js API Gateway<br/>:5000]
    Server -->|Mongoose ODM| DB[(MongoDB 7<br/>:27017)]
    Server -->|HTTP Pipeline| ML[FastAPI ML Service<br/>:8000]
    ML -->|Scikit-Learn| Models[Joblib Regressors & Classifiers]
    Server -->|Vector / BM25 RAG| RAG[Personal Memory Store]
```

### Tech Stack
- **Frontend**: React 19, Vite, Tailwind CSS, Recharts, Lucide React, Canvas Confetti.
- **Backend**: Node.js, Express.js (ESM), JWT authentication, Rate Limiting, Server-Sent Events (SSE).
- **Database**: MongoDB 7 + Mongoose (with in-memory demo fallback for zero-setup execution).
- **Machine Learning**: Python 3.11, FastAPI, scikit-learn, joblib.
- **DevOps & Containers**: Docker, Docker Compose (multi-stage production builds with Nginx SPA routing).

---

## 2. Core Functional Modules

### A. Main Dashboard Command Centre (`/`)
- Unified Life Score (0–100) with daily delta and category breakdowns.
- 6 Domain Vector Control Cards linking directly to individual modules.
- Weekly Productivity multi-line chart (Life Score + Study + Coding).
- Real-time live activity stream with XP rewards.
- Daily AI Cognitive Insight Banner.
- Algorithm Transparency Modal detailing category weights and contributions.

### B. Study Tracker (`/study`)
- Log study sessions with subject, topic, and duration.
- Study pace target meter and daily study streak counter.
- Interactive Pomodoro Tactical Focus Timer.
- Subject breakdown analytics.

### C. Coding & DSA Tracker (`/coding`)
- Track hours coded, DSA problems solved, and programming languages.
- DSA velocity breakdown and language distribution metrics.
- Streak consistency tracker.

### D. Sleep & Circadian Tracker (`/sleep`)
- Bedtime and wake-time automatic duration calculation.
- Sleep debt accumulation meter.
- Sleep quality and factor tagging (caffeine, exercise, screen before bed).
- Circadian stability score.

### E. Expense Tracker (`/expenses`)
- Itemized daily expense logging with category tagging.
- Monthly budget pacing and savings rate calculator.
- Essential vs. discretionary spending ratio.
- Discretionary leak alerts.

### F. Screen Time Tracker (`/screen-time`)
- Record productive vs. entertainment screen time.
- Dopamine / Focus ratio meter.
- Screen time limit enforcement with visual threshold warnings.

### G. Fitness & Health (`/fitness`)
- Log workout modalities (Gym, Running, HIIT, Yoga, Walking).
- Interactive tactile hydration monitor (water intake tracking).
- Manual step counter and consistency streak.
- Non-medical wellness disclaimer.

### H. Goals & Habit Management (`/goals`)
- Create daily, weekly, and quarterly milestone goals.
- Recurring habit tracking with streak heatmaps.
- Goal progress pacing and deadline monitors.

### I. Analytics & ML Predictive Intelligence (`/analytics`)
- 7/30/90-day multi-vector trend visualisations.
- Deep work vs. distraction attention allocation charts.
- 30-Day Activity Heatmap Matrix.
- **Scikit-Learn ML Forecasting Engine**: Forecasts Life Score trajectory, execution velocity, and goal completion probability with statistical confidence levels.

### J. AI Life Coach (`/ai-coach`)
- Holographic waveform avatar with typewriter text streaming.
- Grounded strictly in logged telemetry (never fabricates statistics).
- Conversation archive persistence with history drawer and session switching.
- **RAG Personal Memory Integration**: Retrieves personal notes, reflections, and milestones to contextualize answers.

### K. Future You Simulation Engine (`/future-you`)
- Interactive parameter sliders (Study, Coding, Sleep, Distraction Cap, Exercise).
- 3D Flagship Time Tunnel animation.
- Compound projections across 3 time horizons: **30 Days**, **90 Days**, and **365 Days**.
- Prominent **SIMULATION MODE** banner and non-medical ethical disclaimer.

---

## 3. Quick Start & Execution

### Option A: Run with Docker (Production Stack)

Run all services (MongoDB, Node API, Python ML Service, and Nginx SPA Frontend) in one command:

```bash
docker compose up --build
```

- **Frontend**: [http://localhost:5173](http://localhost:5173)
- **Backend API**: [http://localhost:5000](http://localhost:5000) (Health: `http://localhost:5000/api/health`)
- **ML Service**: [http://localhost:8000](http://localhost:8000) (Docs: `http://localhost:8000/docs`)
- **MongoDB**: `localhost:27017`

To run in development mode with live hot-reloading:

```bash
docker compose -f docker-compose.yml -f docker-compose.dev.yml up
```

To stop containers:

```bash
docker compose down
```

### Google Sign-In Setup

1. Create a **Web application** OAuth client ID in the Google Cloud Console.
2. Add `http://localhost:5173` and your deployed frontend origin to its authorized JavaScript origins.
3. Configure the same client ID in `backend/.env` as `GOOGLE_CLIENT_ID` and `frontend/.env` as `VITE_GOOGLE_CLIENT_ID`.
4. Restart the backend and rebuild the frontend. With Docker Compose, put both variables in the repository-root `.env` file and run `docker compose up --build`.

The backend verifies Google's ID token; no Google client secret is needed for this flow.

---

### Option B: Run Locally (Without Docker)

#### 1. Backend (runs in resilient demo mode if MongoDB is not running)
```bash
cd backend
npm install
npm run dev
```

#### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```

#### 3. ML Service (Optional — Backend includes explainable baseline fallback)
```bash
cd ml-service
python -m venv .venv
# Windows: .venv\Scripts\activate | Unix: source .venv/bin/activate
pip install -r requirements.txt
python training/train_models.py
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

---

## 4. Automated Testing

Run the full backend integration test suite (covering Auth, Schemas, Domain Modules, Life Score Engine, AI Coach, Future You, ML Service, and RAG):

```bash
cd backend
node --test
```

> **Test Suite Health**: 51/51 unit & integration tests passing cleanly.

Verify production frontend build:

```bash
cd frontend
npm run build
```

---

## 5. REST API Reference

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/api/auth/register` | `POST` | User registration with input validation |
| `/api/auth/login` | `POST` | User login issuing JWT token |
| `/api/auth/me` | `GET` | Retrieve authenticated user profile |
| `/api/study` | `GET`, `POST`, `DELETE` | Study session logging and subject breakdowns |
| `/api/study/stats` | `GET` | Study statistics, streaks, and subject velocity |
| `/api/coding` | `GET`, `POST`, `DELETE` | Coding session logging, languages, and DSA problems |
| `/api/coding/stats` | `GET` | Coding stats, language distribution, and total problems |
| `/api/sleep` | `GET`, `POST`, `DELETE` | Sleep records, duration calculation, and quality tags |
| `/api/sleep/stats` | `GET` | Sleep debt, average duration, and consistency score |
| `/api/expenses` | `GET`, `POST`, `DELETE` | Expense transactions, categorization, necessity flags |
| `/api/expenses/stats` | `GET` | Spending totals, category donut data, and budget alerts |
| `/api/screen-time` | `GET`, `POST`, `DELETE` | Screen time records, productive vs gaming minutes |
| `/api/screen-time/stats` | `GET` | Screen time limit status, dopamine ratio |
| `/api/fitness` | `GET`, `POST`, `DELETE` | Workout logs, hydration, and manual steps |
| `/api/fitness/stats` | `GET` | Total workout minutes, hydration averages, streaks |
| `/api/goals` | `GET`, `POST`, `PUT`, `DELETE` | Goal management and milestone pacing |
| `/api/analytics/dashboard` | `GET` | Consolidated dashboard telemetry payload |
| `/api/analytics/activities` | `GET` | Real-time activity feed stream |
| `/api/ai/chat` | `POST` | Grounded AI Coach response with RAG memory citations |
| `/api/ai/conversations` | `GET` | List saved conversation sessions |
| `/api/ai/conversations/:id` | `GET`, `DELETE` | Retrieve or delete specific conversation |
| `/api/ai/predictions` | `GET`, `POST` | ML predictive intelligence for Life Score and goals |
| `/api/future/simulate` | `POST`, `GET` | Future You 30/90/365-day trajectory simulations |
| `/api/events` | `GET` | Server-Sent Events (SSE) telemetry synchronization |
| `/api/health` | `GET` | Backend system health check |
