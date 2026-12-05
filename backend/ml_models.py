
from pathlib import Path
import numpy as np
import pandas as pd

from sklearn.model_selection import train_test_split
from sklearn.linear_model import LinearRegression
from sklearn.ensemble import RandomForestRegressor, IsolationForest
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

BASE_DIR = Path(__file__).resolve().parent
DATA_FILE = BASE_DIR / "data" / "smart_classroom_sample_dataset.csv"

FEATURES = [
    "hour",
    "day_of_week",
    "occupied",
    "light_lux",
    "temperature_c",
    "active_appliances"
]

TARGET = "power_w"

df = pd.read_csv(DATA_FILE)

X = df[FEATURES]
y = df[TARGET]

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.20, random_state=42
)

# Linear Regression
linear_model = make_pipeline(
    StandardScaler(),
    LinearRegression()
)
linear_model.fit(X_train, y_train)

# Random Forest
forest_model = RandomForestRegressor(
    n_estimators=150,
    random_state=42,
    min_samples_leaf=2
)
forest_model.fit(X_train, y_train)

# Isolation Forest
anomaly_model = IsolationForest(
    n_estimators=150,
    contamination=0.04,
    random_state=42
)

anomaly_model.fit(df[FEATURES + [TARGET]])


def predict_power(reading):
    input_data = pd.DataFrame(
        [reading], columns=FEATURES
    )

    lr = linear_model.predict(input_data)[0]
    rf = forest_model.predict(input_data)[0]

    return {
        "linear_regression_w": round(float(lr), 2),
        "random_forest_w": round(float(rf), 2)
    }


def detect_anomaly(reading, power_w):
    data = {**reading, "power_w": power_w}

    input_data = pd.DataFrame(
        [data], columns=FEATURES + [TARGET]
    )

    result = anomaly_model.predict(input_data)[0]

    return {
        "is_anomaly": bool(result == -1),
        "status": "Anomaly detected" if result == -1 else "Normal"
    }


def get_metrics():
    results = {}

    for name, model in [
        ("linear_regression", linear_model),
        ("random_forest", forest_model)
    ]:
        predictions = model.predict(X_test)

        results[name] = {
            "mae": round(float(
                mean_absolute_error(y_test, predictions)
            ), 2),
            "rmse": round(float(
                np.sqrt(mean_squared_error(y_test, predictions))
            ), 2),
            "r2": round(float(
                r2_score(y_test, predictions)
            ), 4)
        }

    return results


def appliance_control(occupied, light_lux, temperature_c):
    lights = occupied == 1 and light_lux < 500
    fans = occupied == 1 and temperature_c >= 27

    return {
        "lights": "ON" if lights else "OFF",
        "fans": "ON" if fans else "OFF"
    }


if __name__ == "__main__":
    print("All three ML models trained successfully!")
    print(get_metrics())
