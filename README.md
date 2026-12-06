
# SmartClass AI

### AI-Based Smart Classroom Energy Management System

A multidisciplinary project developed at VIT Chennai to optimize classroom energy consumption using machine learning, intelligent appliance recommendations and interactive energy monitoring.

## Project Overview

SmartClass AI analyzes classroom conditions such as occupancy, temperature, light intensity and appliance usage to predict power consumption and identify unusual energy consumption patterns.

The current implementation operates in simulation mode, allowing the software to function independently of physical sensors.

## Features

- Interactive classroom monitoring dashboard
- Virtual sensor simulation
- Machine learning-based power prediction
- Energy anomaly detection
- Intelligent appliance recommendations
- Predefined classroom scenarios
- Power consumption history
- Model performance visualization
- Energy and electricity cost savings estimation
- Input validation and error handling
- Responsive user interface

## Technology Stack

### Frontend
- React
- Vite
- JavaScript
- CSS
- Recharts
- Lucide React
- Axios

### Backend
- Python 3.12
- FastAPI
- Uvicorn
- Pandas
- NumPy
- Scikit-learn

### Machine Learning
- Linear Regression
- Random Forest Regressor
- Isolation Forest

## System Architecture

Virtual Sensor Inputs
        |
        v
React Dashboardents.txt
        |
        v
FastAPI Backend
        |
        v
Machine Learning Models
        |
        v
Predictions and Recommendations
        |
        v
Dashboard Visualization

## Model Performance

| Metric | Linear Regression | Random Forest |
|--------|------------------|---------------|
| MAE | 31.69 W | 44.53 W |
| RMSE | 62.34 W | 74.98 W |
| R² | 0.6087 | 0.4339 |

These results are based on the current synthetic dataset and model evaluation.

## Installation

### Prerequisites

- Python 3.12uirements.txt
- Node.js 24
- npm
- Git

### Backend Setup

Open a terminal in the project root.

```powershell
py -3.12 -m venv backend/.venv
```

Install the required dependencies.

```powershell
.\backend\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

Start the backend server.

```powershell
.\backend\.venv\Scripts\python.exe -m uvicorn backend.main:app --reload
```

Backend URL:

http://127.0.0.1:8000

API Documentation:

http://127.0.0.1:8000/docs

### Frontend Setup

Open a separate terminal.

```powershell
cd frontend
npm.cmd ci
npm.cmd run dev
```

Frontend URL:

http://localhost:5173


### One-Click Launcher (Windows)

After completing the backend and frontend dependency installation:

1. Open the SmartClass-AI project folder.
2. Double-click `Start-SmartClass.bat`.
3. Wait for the backend and frontend servers to start.
4. The dashboard will automatically open in your default browser.

Keep both server terminal windows open while using the application.

To stop the application, press Ctrl+C in both server terminals.

The launcher requires Python 3.12, Node.js, and all project dependencies to be installed. Ensure ports 8000 and 5173 are available before launching.


Keep both servers running while using the application.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | / | Application status |
| GET | /api/health | Backend health check |
| GET | /api/metrics | Model performance |
| GET | /api/dataset | Classroom dataset |
| POST | /api/predict | Power prediction |
| POST | /api/anomaly | Anomaly detection |

## Dataset

The current system uses a synthetic classroom dataset containing 100 records.

The dataset includes classroom occupancy, temperature, light intensity, appliance usage and power consumption.

## Simulation Scenarios

- Normal Classroom
- Empty Classroom
- Energy Wastage
- Bright Classroom

## Sustainable Development Goal

SDG 7: Affordable and Clean Energy

The project aims to support efficient energy utilization and reduce unnecessary electricity consumption in educational institutions.

## Current Limitations

- Physical hardware integration is pending.
- Current sensor readings are simulated.
- Energy and cost savings are estimates.
- Model performance may change with real-world data.

## Future Scope

- Real-time IoT sensor integration
- Automated appliance control
- Real-world dataset collection
- Improved machine learning accuracy
- Multi-classroom energy monitoring

## Institution

Vellore Institute of Technology, Chennai

Multidisciplinary Project (MDP)
## Standalone Windows Application

SmartClass AI is available as a standalone Windows executable.

### Running the Application

1. Obtain SmartClass-AI.exe.
2. Double-click the executable.
3. The dashboard opens automatically in the default browser.
4. Keep the console window open while using the application.

Local URL: http://127.0.0.1:8001

Python and Node.js installations are not required to run the packaged application.

### Building the Executable

From the project root, run:

```powershell
cd frontend
npm.cmd ci
npm.cmd run build
cd ..
.\backend\.venv\Scripts\python.exe -m pip install pyinstaller
.\backend\.venv\Scripts\python.exe -m PyInstaller --noconfirm --clean SmartClass-AI.spec
```

The executable is generated inside the dist folder.
Building requires the existing Python and Node.js development environment.

### Dynamic Energy Savings

The savings estimator compares simulated power consumption
with the Linear Regression reference prediction.

Savings are recalculated after running AI analysis.
Users can also manually adjust the calculation parameters.

### Current Limitations

- Uses synthetic classroom data.
- Energy savings are hypothetical estimates.
- Physical ESP32 and sensor integration is pending.
- Standalone portability testing on other Windows devices is pending.