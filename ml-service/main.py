import os
from typing import Any, Dict

import joblib
import numpy as np
from fastapi import FastAPI
from pydantic import BaseModel, Field

MODEL_DIR = os.environ.get('MODEL_PATH', './models')
app = FastAPI(title='LifeOS AI ML Service', version='1.0.0')


class PredictionInput(BaseModel):
    study_hours: float = Field(..., ge=0)
    coding_hours: float = Field(..., ge=0)
    sleep_hours: float = Field(..., ge=0)
    workout_minutes: float = Field(..., ge=0)
    gaming_minutes: float = Field(..., ge=0)
    social_media_minutes: float = Field(..., ge=0)
    spending: float = Field(..., ge=0)
    task_completion_rate: float = Field(..., ge=0, le=100)
    mood: float = Field(..., ge=1, le=10)
    previous_life_score: float = Field(..., ge=0, le=100)
    goal_progress: float = Field(..., ge=0, le=100)


@app.get('/health')
def health():
    return {'status': 'ok', 'message': 'ML service is healthy.'}


def load_model(name: str):
    path = os.path.join(MODEL_DIR, f'{name}.joblib')
    if not os.path.exists(path):
        return None
    return joblib.load(path)


def fallback_prediction(model_name: str, payload: Dict[str, Any]):
    base = (
        payload['study_hours'] * 16 +
        payload['coding_hours'] * 14 +
        payload['sleep_hours'] * 5 +
        payload['workout_minutes'] * 0.22 +
        payload['task_completion_rate'] * 0.6 -
        payload['gaming_minutes'] * 0.05 -
        payload['social_media_minutes'] * 0.04
    )
    if model_name == 'life_score_model':
        prediction = max(0, min(100, round(base)))
    elif model_name == 'productivity_model':
        prediction = max(0, min(100, round(base * 0.9)))
    elif model_name == 'goal_success_model':
        prediction = max(0, min(100, round(40 + payload['goal_progress'] * 0.45)))
    else:
        prediction = max(0, min(100, round(50 + payload['mood'] * 4 + payload['sleep_hours'] * 3)))
    return prediction


@app.post('/predict/life-score')
def predict_life_score(payload: PredictionInput):
    model = load_model('life_score_model')
    features = np.array([[
        payload.study_hours,
        payload.coding_hours,
        payload.sleep_hours,
        payload.workout_minutes,
        payload.gaming_minutes,
        payload.social_media_minutes,
        payload.spending,
        payload.task_completion_rate,
        payload.mood,
        payload.previous_life_score,
        payload.goal_progress,
    ]])
    if model is None:
        prediction = fallback_prediction('life_score_model', payload.model_dump())
        return {'prediction': prediction, 'confidence': 0.72, 'message': 'Estimated trajectory based on recent behavior'}
    prediction = float(model.predict(features)[0])
    return {'prediction': round(prediction), 'confidence': 0.82, 'message': 'Estimated trajectory based on recent behavior'}


@app.post('/predict/productivity')
def predict_productivity(payload: PredictionInput):
    model = load_model('productivity_model')
    features = np.array([[
        payload.study_hours,
        payload.coding_hours,
        payload.sleep_hours,
        payload.workout_minutes,
        payload.gaming_minutes,
        payload.social_media_minutes,
        payload.spending,
        payload.task_completion_rate,
        payload.mood,
        payload.previous_life_score,
        payload.goal_progress,
    ]])
    if model is None:
        prediction = fallback_prediction('productivity_model', payload.model_dump())
        return {'prediction': prediction, 'confidence': 0.70, 'message': 'Estimated trajectory based on recent behavior'}
    prediction = float(model.predict(features)[0])
    return {'prediction': round(prediction), 'confidence': 0.79, 'message': 'Estimated trajectory based on recent behavior'}


@app.post('/predict/goal-success')
def predict_goal_success(payload: PredictionInput):
    model = load_model('goal_success_model')
    features = np.array([[
        payload.study_hours,
        payload.coding_hours,
        payload.sleep_hours,
        payload.workout_minutes,
        payload.gaming_minutes,
        payload.social_media_minutes,
        payload.spending,
        payload.task_completion_rate,
        payload.mood,
        payload.previous_life_score,
        payload.goal_progress,
    ]])
    if model is None:
        prediction = fallback_prediction('goal_success_model', payload.model_dump())
        return {'prediction': prediction, 'confidence': 0.68, 'message': 'Estimated challenge likelihood based on recent behavior'}
    prediction = float(model.predict(features)[0])
    return {'prediction': round(prediction), 'confidence': 0.77, 'message': 'Estimated challenge likelihood based on recent behavior'}


@app.post('/simulate/future')
def simulate_future(payload: PredictionInput):
    base_life = fallback_prediction('life_score_model', payload.model_dump())
    new_score = max(0, min(100, base_life + 10))
    return {
        'prediction': new_score,
        'confidence': 0.75,
        'message': 'Estimated trajectory based on your logged behavior.',
        'scenario': {
            'in_30_days': {'life_score': f'{base_life} → {new_score}'},
            'in_90_days': {'placement_readiness': 'Moderate', 'coding_consistency': 'Needs improvement'},
        },
    }


if __name__ == '__main__':
    import uvicorn
    uvicorn.run(app, host='0.0.0.0', port=8000)
