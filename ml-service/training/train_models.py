import os
import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, r2_score
from sklearn.model_selection import train_test_split

DATASET_PATH = os.path.join(os.path.dirname(__file__), 'demo_data.csv')
MODEL_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'models')
os.makedirs(MODEL_DIR, exist_ok=True)


def build_demo_dataset():
    rng = np.random.default_rng(42)
    rows = []

    for i in range(200):
        study_hours = round(float(rng.uniform(1.0, 4.5)), 2)
        coding_hours = round(float(rng.uniform(0.8, 4.0)), 2)
        sleep_hours = round(float(rng.uniform(5.5, 8.5)), 2)
        workout_minutes = int(rng.uniform(20, 70))
        gaming_minutes = int(rng.uniform(30, 180))
        social_media_minutes = int(rng.uniform(30, 150))
        spending = round(float(rng.uniform(200, 800)), 2)
        task_completion_rate = round(float(rng.uniform(40, 100)), 2)
        mood = round(float(rng.uniform(3, 9)), 2)
        previous_life_score = int(rng.uniform(55, 90))
        goal_progress = int(rng.uniform(20, 100))

        life_score = int(
            20 +
            min(100, study_hours * 12) +
            min(100, coding_hours * 12) +
            min(100, sleep_hours * 7) +
            min(100, workout_minutes * 0.4) +
            (100 - gaming_minutes * 0.25) * 0.3 +
            (100 - social_media_minutes * 0.2) * 0.2 +
            task_completion_rate * 0.4
        )

        productivity = int(
            25 +
            task_completion_rate * 0.6 +
            study_hours * 18 +
            coding_hours * 20 -
            gaming_minutes * 0.08 -
            social_media_minutes * 0.05
        )

        goal_success = int(
            20 +
            goal_progress * 0.45 +
            task_completion_rate * 0.3 +
            sleep_hours * 7 -
            gaming_minutes * 0.05
        )

        habit_improvement = int(
            30 +
            (study_hours - 1.5) * 14 +
            (sleep_hours - 6) * 12 +
            (workout_minutes - 25) * 0.25 -
            (gaming_minutes - 80) * 0.08
        )

        rows.append({
            'study_hours': study_hours,
            'coding_hours': coding_hours,
            'sleep_hours': sleep_hours,
            'workout_minutes': workout_minutes,
            'gaming_minutes': gaming_minutes,
            'social_media_minutes': social_media_minutes,
            'spending': spending,
            'task_completion_rate': task_completion_rate,
            'mood': mood,
            'previous_life_score': previous_life_score,
            'goal_progress': goal_progress,
            'life_score': max(0, min(100, life_score)),
            'productivity': max(0, min(100, productivity)),
            'goal_success_probability': max(0, min(100, goal_success)),
            'habit_improvement_score': max(0, min(100, habit_improvement)),
        })

    df = pd.DataFrame(rows)
    df.to_csv(DATASET_PATH, index=False)
    return df


def train_and_save_model(model_name, model, X_train, y_train, X_test, y_test):
    model.fit(X_train, y_train)
    preds = model.predict(X_test)
    mae = mean_absolute_error(y_test, preds)
    r2 = r2_score(y_test, preds)
    joblib.dump(model, os.path.join(MODEL_DIR, f'{model_name}.joblib'))
    return {'mae': mae, 'r2': r2}


def main():
    df = build_demo_dataset()
    target_features = [
        'study_hours', 'coding_hours', 'sleep_hours', 'workout_minutes', 'gaming_minutes',
        'social_media_minutes', 'spending', 'task_completion_rate', 'mood',
        'previous_life_score', 'goal_progress'
    ]

    X = df[target_features]
    y_life = df['life_score']
    y_productivity = df['productivity']
    y_goal = df['goal_success_probability']
    y_habit = df['habit_improvement_score']

    models = {
        'life_score_model': RandomForestRegressor(n_estimators=200, random_state=42),
        'productivity_model': GradientBoostingRegressor(random_state=42),
        'goal_success_model': LinearRegression(),
        'habit_model': RandomForestRegressor(n_estimators=200, random_state=42),
    }

    X_train, X_test, y_life_train, y_life_test = train_test_split(X, y_life, test_size=0.2, random_state=42)
    _, _, y_productivity_train, y_productivity_test = train_test_split(X, y_productivity, test_size=0.2, random_state=42)
    _, _, y_goal_train, y_goal_test = train_test_split(X, y_goal, test_size=0.2, random_state=42)
    _, _, y_habit_train, y_habit_test = train_test_split(X, y_habit, test_size=0.2, random_state=42)

    metrics = {
        'life_score_model': train_and_save_model('life_score_model', models['life_score_model'], X_train, y_life_train, X_test, y_life_test),
        'productivity_model': train_and_save_model('productivity_model', models['productivity_model'], X_train, y_productivity_train, X_test, y_productivity_test),
        'goal_success_model': train_and_save_model('goal_success_model', models['goal_success_model'], X_train, y_goal_train, X_test, y_goal_test),
        'habit_model': train_and_save_model('habit_model', models['habit_model'], X_train, y_habit_train, X_test, y_habit_test),
    }

    print('Trained models successfully.')
    print(metrics)


if __name__ == '__main__':
    main()
