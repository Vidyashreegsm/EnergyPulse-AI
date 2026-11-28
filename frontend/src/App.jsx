import { useCallback, useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import {
  Activity, AlertTriangle, ArrowDownRight, ArrowUpRight,
  BatteryCharging, CheckCircle2, Clock3, Cpu, Gauge,
  LayoutDashboard, RefreshCw, Zap, Thermometer,
  Wifi, Server, TrendingUp, CircleDot
} from 'lucide-react'
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer,
  Tooltip, XAxis, YAxis
} from 'recharts'
import './App.css'

const API = 'http://127.0.0.1:8000'

const initialForm = {
  hour: 14,
  day_of_week: 2,
  temperature: 30,
  voltage: 230,
  current: 105,
  occupancy: 70,
  power_consumption: 23
}

function App() {
  const [history, setHistory] = useState([])
  const [backendOnline, setBackendOnline] = useState(false)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState(initialForm)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  const fetchDashboard = useCallback(async () => {
    try {
      const [healthResponse, historyResponse] = await Promise.all([
        axios.get(`${API}/health`),
        axios.get(`${API}/api/v1/history?limit=100`)
      ])

      setBackendOnline(healthResponse.data.status === 'healthy')
      setHistory(historyResponse.data)
      setError('')
    } catch {
      setBackendOnline(false)
      setError('Unable to connect to the backend. Check that FastAPI is running.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchDashboard()
    const interval = setInterval(fetchDashboard, 15000)
    return () => clearInterval(interval)
  }, [fetchDashboard])

  const stats = useMemo(() => {
    const total = history.length
    const anomalies = history.filter(item => item.prediction === 'ANOMALY').length
    const average = total
      ? history.reduce((sum, item) => sum + item.power_consumption, 0) / total
      : 0
    const latest = history[0]

    return {
      total,
      anomalies,
      average: average.toFixed(1),
      latestPower: latest ? latest.power_consumption.toFixed(1) : '0.0',
      anomalyRate: total ? ((anomalies / total) * 100).toFixed(1) : '0.0'
    }
  }, [history])

  const chartData = useMemo(() => {
    return [...history]
      .reverse()
      .map(item => ({
        time: new Date(item.created_at).toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit'
        }),
        power: item.power_consumption,
        risk: item.anomaly_probability
      }))
  }, [history])

  const updateField = (event) => {
    const { name, value } = event.target
    setForm(previous => ({ ...previous, [name]: value }))
  }

  const submitPrediction = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setError('')
    setResult(null)

    try {
      const payload = {
        hour: Number(form.hour),
        day_of_week: Number(form.day_of_week),
        temperature: Number(form.temperature),
        voltage: Number(form.voltage),
        current: Number(form.current),
        occupancy: Number(form.occupancy),
        power_consumption: Number(form.power_consumption)
      }

      const response = await axios.post(`${API}/api/v1/predict`, payload)
      setResult(response.data)
      await fetchDashboard()
    } catch (err) {
      setError(
        err.response?.data?.detail
          ? JSON.stringify(err.response.data.detail)
          : 'Prediction failed. Check your input and backend connection.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  const latest = history[0]

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon"><Zap size={23} fill="currentColor" /></div>
          <div>
            <h2>EnergyPulse</h2>
            <span>INTELLIGENCE PLATFORM</span>
          </div>
        </div>

        <div className="side-label">WORKSPACE</div>
        <nav className="navigation">
          <a className="nav-item active" href="#overview">
            <LayoutDashboard size={18} /> Overview
          </a>
          <a className="nav-item" href="#analytics">
            <Activity size={18} /> Analytics
          </a>
          <a className="nav-item" href="#prediction">
            <Cpu size={18} /> AI Prediction
          </a>
          <a className="nav-item" href="#history">
            <Clock3 size={18} /> History
          </a>
        </nav>

        <div className="sidebar-bottom">
          <div className="system-card">
            <div className="system-heading">
              <span className="status-dot" />
              System status
            </div>
            <strong>{backendOnline ? 'Operational' : 'Disconnected'}</strong>
            <p>{backendOnline ? 'API connection established' : 'Waiting for backend'}</p>
          </div>
          <div className="sidebar-footer">
            <div className="avatar">EP</div>
            <div>
              <strong>EnergyPulse AI</strong>
              <span>Version 1.0.0</span>
            </div>
          </div>
        </div>
      </aside>

      <main className="main-content" id="overview">
        <header className="topbar">
          <div>
            <div className="breadcrumb">Workspace <span>/</span> Overview</div>
            <h1>Energy Dashboard</h1>
            <p className="page-subtitle">Monitor energy consumption and detect anomalies with AI.</p>
          </div>
          <div className="top-actions">
            <div className={`connection ${backendOnline ? 'connected' : 'disconnected'}`}>
              <span className="status-dot" />
              {backendOnline ? 'API Connected' : 'API Offline'}
            </div>
            <button className="icon-button" onClick={fetchDashboard} title="Refresh data">
              <RefreshCw size={17} />
            </button>
          </div>
        </header>

        {error && (
          <div className="error-banner">
            <AlertTriangle size={17} />
            {error}
          </div>
        )}

        <section className="welcome-row">
          <div>
            <div className="eyebrow"><CircleDot size={13} /> ENERGY MONITORING SYSTEM</div>
            <h2>Energy intelligence at a glance.</h2>
            <p>AI-powered insights to help you understand unusual energy usage.</p>
          </div>
          <div className="welcome-icon"><BatteryCharging size={42} /></div>
        </section>

        <section className="stats-grid">
          <StatCard
            label="LATEST POWER READING"
            value={stats.latestPower}
            unit="kW"
            icon={<Zap size={19} />}
            color="blue"
            note="Most recent recorded reading"
          />
          <StatCard
            label="AVERAGE CONSUMPTION"
            value={stats.average}
            unit="kW"
            icon={<Gauge size={19} />}
            color="purple"
            note="Across recorded predictions"
          />
          <StatCard
            label="ANOMALIES DETECTED"
            value={stats.anomalies}
            unit="events"
            icon={<AlertTriangle size={19} />}
            color="orange"
            note={`${stats.anomalyRate}% of recorded predictions`}
          />
          <StatCard
            label="TOTAL PREDICTIONS"
            value={stats.total}
            unit="records"
            icon={<Activity size={19} />}
            color="green"
            note="Saved in SQLite database"
          />
        </section>

        <section className="content-grid" id="analytics">
          <div className="panel chart-panel">
            <div className="panel-header">
              <div>
                <h3>Energy consumption</h3>
                <p>Recorded power readings over time</p>
              </div>
              <span className="panel-tag"><TrendingUp size={14} /> HISTORY</span>
            </div>

            {chartData.length > 0 ? (
              <div className="chart-container">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="powerGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#36a4ff" stopOpacity={0.28} />
                        <stop offset="100%" stopColor="#36a4ff" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="#202b3d" strokeDasharray="4 5" vertical={false} />
                    <XAxis dataKey="time" stroke="#77849a" tickLine={false} axisLine={false} />
                    <YAxis stroke="#77849a" tickLine={false} axisLine={false} width={48} />
                    <Tooltip
                      contentStyle={{
                        background: '#111c2d',
                        border: '1px solid #293951',
                        borderRadius: '10px',
                        color: '#fff'
                      }}
                      formatter={(value) => [`${value} kW`, 'Power']}
                    />
                    <Area
                      type="monotone"
                      dataKey="power"
                      stroke="#36a4ff"
                      strokeWidth={2.5}
                      fill="url(#powerGradient)"
                      activeDot={{ r: 5, fill: '#36a4ff' }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="empty-chart">
                <Activity size={30} />
                <strong>No readings yet</strong>
                <span>Submit your first AI prediction to populate the chart.</span>
              </div>
            )}
            <div className="chart-footer">
              <span><span className="legend-dot" /> Power consumption (kW)</span>
              <span>{chartData.length} data points</span>
            </div>
          </div>

          <div className="panel insight-panel">
            <div className="panel-header">
              <div>
                <h3>AI insights</h3>
                <p>Latest detection summary</p>
              </div>
              <div className="ai-icon"><Cpu size={19} /></div>
            </div>

            {latest ? (
              <>
                <div className={`insight-status ${latest.prediction === 'ANOMALY' ? 'danger' : 'safe'}`}>
                  {latest.prediction === 'ANOMALY'
                    ? <AlertTriangle size={21} />
                    : <CheckCircle2 size={21} />}
                  <div>
                    <strong>{latest.prediction}</strong>
                    <span>Latest AI prediction</span>
                  </div>
                </div>
                <div className="probability-block">
                  <div className="probability-label">
                    <span>Anomaly probability</span>
                    <strong>{latest.anomaly_probability}%</strong>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{ width: `${Math.min(latest.anomaly_probability, 100)}%` }}
                    />
                  </div>
                </div>
                <div className="risk-row">
                  <span>Risk classification</span>
                  <strong className={`risk-badge ${latest.risk_level.toLowerCase()}`}>
                    {latest.risk_level}
                  </strong>
                </div>
                <p className="recommendation">{latest.recommendation}</p>
              </>
            ) : (
              <div className="empty-insight">
                <Cpu size={30} />
                <strong>Waiting for prediction</strong>
                <span>AI insights will appear here after your first reading.</span>
              </div>
            )}
          </div>
        </section>

        <section className="panel prediction-panel" id="prediction">
          <div className="panel-header">
            <div>
              <h3>Run AI prediction</h3>
              <p>Enter sensor readings to analyze energy consumption.</p>
            </div>
            <div className="prediction-heading-icon"><Zap size={19} /></div>
          </div>

          <form onSubmit={submitPrediction}>
            <div className="form-grid">
              <InputField label="Hour (0–23)" name="hour" value={form.hour} onChange={updateField} min="0" max="23" />
              <InputField label="Day of week (0–6)" name="day_of_week" value={form.day_of_week} onChange={updateField} min="0" max="6" />
              <InputField label="Temperature (°C)" name="temperature" value={form.temperature} onChange={updateField} step="any" icon={<Thermometer size={14} />} />
              <InputField label="Voltage (V)" name="voltage" value={form.voltage} onChange={updateField} step="any" />
              <InputField label="Current (A)" name="current" value={form.current} onChange={updateField} step="any" />
              <InputField label="Occupancy (%)" name="occupancy" value={form.occupancy} onChange={updateField} min="0" max="100" />
              <InputField label="Power consumption (kW)" name="power_consumption" value={form.power_consumption} onChange={updateField} step="any" />
            </div>
            <div className="form-bottom">
              <span><Wifi size={15} /> Prediction processed by your local AI backend</span>
              <button className="predict-button" type="submit" disabled={submitting || !backendOnline}>
                {submitting ? <RefreshCw size={17} className="spin" /> : <Zap size={17} />}
                {submitting ? 'Analyzing...' : 'Analyze energy usage'}
              </button>
            </div>
          </form>

          {result && (
            <div className={`result-banner ${result.prediction === 'ANOMALY' ? 'danger' : 'safe'}`}>
              {result.prediction === 'ANOMALY'
                ? <AlertTriangle size={22} />
                : <CheckCircle2 size={22} />}
              <div>
                <strong>{result.prediction} · {result.risk_level} RISK</strong>
                <p>Anomaly probability: {result.anomaly_probability}% · Record #{result.id}</p>
                <p>{result.recommendation}</p>
              </div>
            </div>
          )}
        </section>

        <section className="panel history-panel" id="history">
          <div className="panel-header">
            <div>
              <h3>Recent predictions</h3>
              <p>Latest records retrieved from your database</p>
            </div>
            <button className="text-button" onClick={fetchDashboard}>
              <RefreshCw size={14} /> Refresh
            </button>
          </div>

          {loading ? (
            <div className="table-message">Loading prediction history...</div>
          ) : history.length === 0 ? (
            <div className="table-message">No prediction records available yet.</div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>RECORD</th>
                    <th>POWER</th>
                    <th>TEMPERATURE</th>
                    <th>AI RESULT</th>
                    <th>PROBABILITY</th>
                    <th>RISK</th>
                    <th>TIME</th>
                  </tr>
                </thead>
                <tbody>
                  {history.slice(0, 10).map(item => (
                    <tr key={item.id}>
                      <td>#{item.id}</td>
                      <td>{item.power_consumption} kW</td>
                      <td>{item.temperature} °C</td>
                      <td>
                        <span className={`table-status ${item.prediction.toLowerCase()}`}>
                          {item.prediction === 'ANOMALY'
                            ? <AlertTriangle size={13} />
                            : <CheckCircle2 size={13} />}
                          {item.prediction}
                        </span>
                      </td>
                      <td>{item.anomaly_probability}%</td>
                      <td><span className={`risk-badge ${item.risk_level.toLowerCase()}`}>{item.risk_level}</span></td>
                      <td>{new Date(item.created_at).toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <footer className="page-footer">
          <span>© 2026 EnergyPulse AI · Intelligent Energy Monitoring</span>
          <span><Server size={13} /> FastAPI · Random Forest · SQLite</span>
        </footer>
      </main>
    </div>
  )
}

function StatCard({ label, value, unit, icon, color, note }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${color}`}>{icon}</div>
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}<span>{unit}</span></div>
      <div className="stat-note">{note}</div>
    </div>
  )
}

function InputField({ label, name, value, onChange, ...props }) {
  return (
    <label className="input-field">
      <span>{label}</span>
      <input
        type="number"
        name={name}
        value={value}
        onChange={onChange}
        required
        {...props}
      />
    </label>
  )
}

export default App
