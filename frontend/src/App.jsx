
import { useState, useEffect } from "react";
import axios from "axios";
import {
  Zap, Users, Thermometer, Sun, Lightbulb,
  Fan, ShieldAlert, Activity, BrainCircuit,
  LayoutDashboard, Database, BarChart3
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend, AreaChart, Area
} from "recharts";
import "./App.css";

const API = import.meta.env.DEV ? "http://127.0.0.1:8000" : "";

function App() {
  const [reading, setReading] = useState({
    hour: 10,
    day_of_week: 1,
    occupied: 1,
    light_lux: 320,
    temperature_c: 29,
    active_appliances: 4
  });

  const [power, setPower] = useState(950);
  const [prediction, setPrediction] = useState(null);
  const [anomaly, setAnomaly] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [history, setHistory] = useState([]);
  const [baseline, setBaseline] = useState(950);
const [optimized, setOptimized] = useState(150);
const [hours, setHours] = useState(4);
const [days, setDays] = useState(22);
const [tariff, setTariff] = useState(8);
const [historyError, setHistoryError] = useState("");
  const [online, setOnline] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    axios.get(`${API}/api/health`)
      .then(() => setOnline(true))
      .catch(() => setOnline(false));

    axios.get(`${API}/api/metrics`)
      .then(res => setMetrics(res.data))
      .catch(() => setError("Unable to load model metrics."));
  }, []);

useEffect(() => {
  axios.get(`${API}/api/dataset`)
    .then(res => {
      const records = res.data.data.map((row, index) => ({
        record: index + 1,
        power: Number(row.power_w),
        temperature: Number(row.temperature_c),
        occupied: Number(row.occupied)
      }));

      setHistory(records);
    })
    .catch(() => {
      setHistoryError("Unable to load dataset records.");
    });
}, []);

  function update(key, value) {
    setReading(prev => ({
      ...prev,
      [key]: Number(value)
    }));
    setPrediction(null);
    setAnomaly(null);
  }

function applyPreset(type) {
  const presets = {
    normal: {
      hour: 10,
      day_of_week: 1,
      occupied: 1,
      light_lux: 350,
      temperature_c: 28,
      active_appliances: 4,
      power: 250
    },
    empty: {
      hour: 18,
      day_of_week: 1,
      occupied: 0,
      light_lux: 600,
      temperature_c: 26,
      active_appliances: 0,
      power: 10
    },
    wastage: {
      hour: 10,
      day_of_week: 1,
      occupied: 0,
      light_lux: 320,
      temperature_c: 29,
      active_appliances: 4,
      power: 950
    },
    bright: {
      hour: 12,
      day_of_week: 1,
      occupied: 1,
      light_lux: 900,
      temperature_c: 25,
      active_appliances: 2,
      power: 120
    }
  };

  const { power: presetPower, ...sensorData } = presets[type];

  setReading(sensorData);
  setPower(presetPower);
  setPrediction(null);
  setAnomaly(null);
  setError("");
}

  async function analyze() {

  setError("");
  setPrediction(null);
  setAnomaly(null);

  if (!Number.isInteger(reading.hour) ||
      reading.hour < 0 || reading.hour > 23) {
    setError("Hour must be an integer between 0 and 23.");
    return;
  }

  if (!Number.isInteger(reading.day_of_week) ||
      reading.day_of_week < 0 || reading.day_of_week > 6) {
    setError("Day index must be an integer between 0 and 6.");
    return;
  }

  if (!Number.isInteger(reading.active_appliances) ||
      reading.active_appliances < 0) {
    setError("Active appliances must be a non-negative integer.");
    return;
  }

  if (!Number.isFinite(power) || power < 0) {
    setError("Power consumption must be a valid non-negative number.");
    return;
  }
    setLoading(true);
    setError("");
    setPrediction(null);
    setAnomaly(null);

    try {
      const [pred, alert] = await Promise.all([
        axios.post(`${API}/api/predict`, reading),
        axios.post(`${API}/api/anomaly`, {
          ...reading,
          power_w: Number(power)
        })
      ]);

      setPrediction(pred.data);

setBaseline(Number(power));

setOptimized(
  Math.max(0, Number(pred.data.predictions.linear_regression_w))
);
      setAnomaly(alert.data);
      setOnline(true);
    } catch {
      setError("Analysis failed. Check the backend and input values.");
    } finally {
      setLoading(false);
    }
  }
const savedPower = Math.max(0, baseline - optimized);

const savedPercentage = baseline > 0
  ? (savedPower / baseline) * 100
  : 0;

const monthlyEnergy = savedPower * hours * days / 1000;

const monthlyCost = monthlyEnergy * tariff;

const annualEnergy = monthlyEnergy * 12;

const annualCost = monthlyCost * 12;
  const chartData = metrics ? [
    {
      metric: "MAE",
      LR: metrics.linear_regression.mae,
      RF: metrics.random_forest.mae
    },
    {
      metric: "RMSE",
      LR: metrics.linear_regression.rmse,
      RF: metrics.random_forest.rmse
    }
  ] : [];

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <Zap size={30} />
          <div>
            <h2>SmartClass AI</h2>
            <small>Energy Intelligence</small>
          </div>
        </div>

        <p className="nav-label">WORKSPACE</p>

        <nav>
          <a href="#dashboard"><LayoutDashboard /> Dashboard</a>
          <a href="#simulation"><Activity /> Simulation</a>
          <a href="#analytics"><BarChart3 /> Analytics</a>
          <a href="#models"><BrainCircuit /> ML Models</a>
          <a href="#history"><Activity /> Power History</a>
<a href="#savings"><Zap /> Energy Savings</a>
        </nav>

        <div className="sidebar-footer">
          <Database size={20} />
          <p>Synthetic dataset</p>
          <small>VIT Chennai | MDP 2026</small>
        </div>
      </aside>

      <main id="dashboard">
        <header>
          <div>
            <p className="eyebrow">ENERGY MANAGEMENT SYSTEM</p>
            <h1>Classroom Overview</h1>
            <p>AI-powered classroom energy optimization</p>
          </div>

          <div className="status">
            {online ? "● Backend online" : "● Backend offline"}
          </div>
        </header>

        <div className="notice">
          <Activity size={18} />
          Simulation mode — no physical sensors connected
        </div>

        <div className="stats">
          <div className="panel stat">
            <Users />
            <p>Occupancy</p>
            <h2>{reading.occupied ? "Occupied" : "Empty"}</h2>
          </div>

          <div className="panel stat">
            <Thermometer />
            <p>Temperature</p>
            <h2>{reading.temperature_c}°C</h2>
          </div>

          <div className="panel stat">
            <Sun />
            <p>Light intensity</p>
            <h2>{reading.light_lux} lux</h2>
          </div>

          <div className="panel stat">
            <Zap />
            <p>Simulated power</p>
            <h2>{power} W</h2>
          </div>
        </div>

<section className="panel presets">
  <h2>Quick Simulation Scenarios</h2>
  <p>Select a predefined classroom environment.</p>

  <div className="preset-grid">
    <button disabled={loading}
      onClick={() => applyPreset("normal")}>
      <Users size={24} />
      <strong>Normal Classroom</strong>
      <small>Occupied · 250 W</small>
    </button>

    <button disabled={loading}
      onClick={() => applyPreset("empty")}>
      <Lightbulb size={24} />
      <strong>Empty Classroom</strong>
      <small>Unoccupied · 10 W</small>
    </button>

    <button disabled={loading}
      onClick={() => applyPreset("wastage")}>
      <ShieldAlert size={24} />
      <strong>Energy Wastage</strong>
      <small>Unoccupied · 950 W</small>
    </button>

    <button disabled={loading}
      onClick={() => applyPreset("bright")}>
      <Sun size={24} />
      <strong>Bright Classroom</strong>
      <small>Occupied · 120 W</small>
    </button>
  </div>
</section>

        <div className="dashboard-grid">
          <section className="panel" id="simulation">
            <h2>Classroom Simulator</h2>
            <p>Configure the virtual sensor readings.</p>

            <div className="fields">
              <label>
                Occupancy
                <select
                  value={reading.occupied}
                  onChange={e => update("occupied", e.target.value)}
                >
                  <option value={1}>Occupied</option>
                  <option value={0}>Unoccupied</option>
                </select>
              </label>

              <label>
                Hour (0–23)
                <input type="number" min="0" max="23"
                  value={reading.hour}
                  onChange={e => update("hour", e.target.value)} />
              </label>

              <label>
                Day index (0–6)
                <input type="number" min="0" max="6"
                  value={reading.day_of_week}
                  onChange={e => update("day_of_week", e.target.value)} />
              </label>

              <label>
                Active appliances
                <input type="number" min="0"
                  value={reading.active_appliances}
                  onChange={e => update("active_appliances", e.target.value)} />
              </label>

              <label>
                Temperature: {reading.temperature_c}°C
                <input type="range" min="15" max="45"
                  value={reading.temperature_c}
                  onChange={e => update("temperature_c", e.target.value)} />
              </label>

              <label>
                Light intensity: {reading.light_lux} lux
                <input type="range" min="0" max="1500"
                  value={reading.light_lux}
                  onChange={e => update("light_lux", e.target.value)} />
              </label>

              <label>
                Simulated power (W)
                <input type="number" min="0" value={power}
                  onChange={e => {
                    setPower(Number(e.target.value));
                    setAnomaly(null);
                  }} />
              </label>
            </div>

            <button onClick={analyze} disabled={loading}>
              <BrainCircuit size={20} />
              {loading ? "Analyzing..." : "Run AI Analysis"}
            </button>

            {error && <p className="error">{error}</p>}
          </section>

          <section className="panel" id="models">
            <h2>AI Prediction Results</h2>
            <p>Estimated classroom power consumption</p>

            <div className="result">
              <span>Linear Regression</span>
              <h2>
                {prediction
                  ? `${prediction.predictions.linear_regression_w} W`
                  : "—"}
              </h2>
            </div>

            <div className="result">
              <span>Random Forest</span>
              <h2>
                {prediction
                  ? `${prediction.predictions.random_forest_w} W`
                  : "—"}
              </h2>
            </div>

            <h3>Recommended Appliance Status</h3>

            <div className="appliances">
              <div className="result">
                <Lightbulb />
                <p>Lights</p>
                <h3 className={
  prediction?.appliances.lights === "ON"
    ? "device-on"
    : "device-off"
}>
  {prediction?.appliances.lights ?? "—"}
</h3>
              </div>

              <div className="result">
                <Fan />
                <p>Fans</p>
                <h3 className={
  prediction?.appliances.fans === "ON"
    ? "device-on"
    : "device-off"
}>
  {prediction?.appliances.fans ?? "—"}
</h3>
              </div>
            </div>

            <div className={`alert ${anomaly?.is_anomaly ? "danger" : ""}`}>
              <ShieldAlert />
              <div>
                <strong>Isolation Forest</strong>
                <p>{anomaly?.status ?? "Awaiting analysis"}</p>
              </div>
            </div>
          </section>
        </div>

        <section className="panel analytics" id="analytics">
          <h2>Model Performance Analytics</h2>
          <p>Held-out test results — lower error is better.</p>

          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#243449" />
              <XAxis dataKey="metric" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" unit=" W" />
              <Tooltip contentStyle={{
                background: "#172334",
                border: "1px solid #334155"
              }} />
              <Legend />
              <Bar dataKey="LR" name="Linear Regression"
                fill="#10b981" radius={[6, 6, 0, 0]} />
              <Bar dataKey="RF" name="Random Forest"
                fill="#3b82f6" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>

          {metrics && (
            <div className="appliances">
              <div className="result">
                <p>Linear Regression R²</p>
                <h2>{metrics.linear_regression.r2}</h2>
              </div>
              <div className="result">
                <p>Random Forest R²</p>
                <h2>{metrics.random_forest.r2}</h2>
              </div>
            </div>
          )}
        </section>

<section className="panel analytics" id="history">
  <h2>Power Consumption History</h2>
  <p>
    Power consumption across synthetic classroom
    dataset records.
  </p>

  <div className="history-stats">
    <div className="result">
      <p>Total Records</p>
      <h2>{history.length}</h2>
    </div>

    <div className="result">
      <p>Average Power</p>
      <h2>
        {history.length
          ? (history.reduce(
              (sum, row) => sum + row.power, 0
            ) / history.length).toFixed(2)
          : "—"} W
      </h2>
    </div>

    <div className="result">
      <p>Peak Power</p>
      <h2>
        {history.length
          ? Math.max(...history.map(row => row.power))
          : "—"} W
      </h2>
    </div>
  </div>

  {historyError && (
    <p className="error">{historyError}</p>
  )}

  <ResponsiveContainer width="100%" height={320}>
    <AreaChart data={history}>
      <defs>
        <linearGradient
          id="powerGradient"
          x1="0" y1="0" x2="0" y2="1"
        >
          <stop offset="5%"
            stopColor="#10b981" stopOpacity={0.5} />
          <stop offset="95%"
            stopColor="#10b981" stopOpacity={0} />
        </linearGradient>
      </defs>

      <CartesianGrid
        strokeDasharray="3 3"
        stroke="#243449"
      />

      <XAxis dataKey="record" stroke="#94a3b8" />
      <YAxis stroke="#94a3b8" unit=" W" />

      <Tooltip
        contentStyle={{
          background: "#101b2b",
          border: "1px solid #334155",
          borderRadius: "10px"
        }}
        labelFormatter={value => `Record ${value}`}
      />

      <Area
        type="linear"
        dataKey="power"
        name="Power Consumption"
        unit=" W"
        stroke="#34d399"
        strokeWidth={2}
        fill="url(#powerGradient)"
      />
    </AreaChart>
  </ResponsiveContainer>

  <p className="dataset-note">
    Source: Synthetic classroom dataset.
    Not live hardware measurements.
  </p>
</section>

<section className="panel analytics" id="savings">
  <h2>Energy & Cost Savings Estimator</h2>
  <p>Compare simulated power with AI-predicted reference power. Values update after AI analysis and can also be adjusted manually.</p>

  <div className="fields">
    <label>
      Baseline Power (W)
      <input type="number" min="0"
        value={baseline}
        onChange={e => setBaseline(
          Math.max(0, Number(e.target.value))
        )} />
    </label>

    <label>
      Reference Power (W)
      <input type="number" min="0"
        value={optimized}
        onChange={e => setOptimized(
          Math.max(0, Number(e.target.value))
        )} />
    </label>

    <label>
      Hours Saved Per Day: {hours}
      <input type="range" min="0" max="24"
        value={hours}
        onChange={e => setHours(Number(e.target.value))} />
    </label>

    <label>
      Operating Days Per Month: {days}
      <input type="range" min="1" max="31"
        value={days}
        onChange={e => setDays(Number(e.target.value))} />
    </label>

    <label>
      Electricity Tariff (₹/kWh)
      <input type="number" min="0" step="0.5"
        value={tariff}
        onChange={e => setTariff(
          Math.max(0, Number(e.target.value))
        )} />
    </label>
  </div>

  <div className="savings-grid">
    <div className="result">
      <p>Potential Power Reduction</p>
      <h2>{savedPower.toFixed(2)} W</h2>
    </div>

    <div className="result">
      <p>Power Reduction Percentage</p>
      <h2>{savedPercentage.toFixed(1)}%</h2>
    </div>

    <div className="result">
      <p>Monthly Energy Savings</p>
      <h2>{monthlyEnergy.toFixed(2)} kWh</h2>
    </div>

    <div className="result">
      <p>Monthly Cost Savings</p>
      <h2>₹{monthlyCost.toFixed(2)}</h2>
    </div>

    <div className="result">
      <p>Annual Energy Savings</p>
      <h2>{annualEnergy.toFixed(2)} kWh</h2>
    </div>

    <div className="result">
      <p>Annual Cost Savings</p>
      <h2>₹{annualCost.toLocaleString("en-IN", {
        maximumFractionDigits: 2
      })}</h2>
    </div>
  </div>

  <p className="dataset-note">
    Estimated savings based on user-defined assumptions.
    Annual estimates assume 12 identical operating months.
    Actual savings require hardware measurements.
  </p>
</section>
        <footer>
          SmartClass AI • VIT Chennai • SDG 7: Affordable and Clean Energy
        </footer>
      </main>
    </div>
  );
}

export default App;
