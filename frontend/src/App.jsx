import { useState, useEffect } from 'react';
import {
  AreaChart, Area, LineChart, Line, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  ReferenceLine
} from 'recharts';
import { useWebSocket } from './hooks/useWebSocket';
import { api } from './utils/api';

// ─── Icons ──────────────────────────────────────────────────────────────────
const Icon = ({ d, size = 20, color = 'currentColor', strokeWidth = 1.8 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

const icons = {
  brain: "M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96-.44 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 1.44-4.66zm5 0a2.5 2.5 0 0 0-1 4.8 2.5 2.5 0 0 0 1.44 4.65 3 3 0 0 0-.34 5.58 2.5 2.5 0 0 0-2.96 3.08A2.5 2.5 0 0 0 12 19.5v-15A2.5 2.5 0 0 0 14.5 2z",
  alert: "M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0zM12 9v4m0 4h.01",
  activity: "M22 12h-4l-3 9L9 3l-3 9H2",
  shield: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z",
  cpu: "M18 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zM9 9h1v1H9zm0 4h1v1H9zm4-4h1v1h-1zm0 4h1v1h-1zM8 2v2m8-2v2M2 8h2m-2 4h2m-2 4h2m16-8h2m-2 4h2m-2 4h2",
  wifi: "M5 12.55a11 11 0 0 1 14.08 0M1.42 9a16 16 0 0 1 21.16 0M8.53 16.11a6 6 0 0 1 6.95 0M12 20h.01",
  zap: "M13 2 3 14h9l-1 8 10-12h-9l1-8z",
  trending: "M23 6l-9.5 9.5-5-5L1 18",
  check: "M20 6 9 17l-5-5",
  server: "M2 3h20v6H2zm0 12h20v6H2zM6 6h.01M6 18h.01",
  layers: "M12 2 2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5",
};

// ─── Custom Tooltip ──────────────────────────────────────────────────────────
const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'rgba(10,10,20,0.95)',
      border: '1px solid rgba(99,179,237,0.3)',
      borderRadius: 8,
      padding: '10px 14px',
      fontSize: 12,
      fontFamily: 'JetBrains Mono, monospace',
      backdropFilter: 'blur(20px)',
    }}>
      <p style={{ color: '#63b3ed', marginBottom: 4 }}>{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color || '#e2e8f0', margin: '2px 0' }}>
          {p.name}: <strong>{typeof p.value === 'number' ? p.value.toFixed(2) : p.value}</strong>
        </p>
      ))}
    </div>
  );
};

// ─── Stat Card ────────────────────────────────────────────────────────────────
const StatCard = ({ label, value, icon, accent, sub, pulse }) => (
  <div style={{
    background: 'rgba(255,255,255,0.03)',
    border: `1px solid ${accent}30`,
    borderRadius: 16,
    padding: '20px 24px',
    position: 'relative',
    overflow: 'hidden',
    boxShadow: `0 0 30px ${accent}10`,
    transition: 'all 0.3s ease',
    cursor: 'default',
  }}
    onMouseEnter={e => e.currentTarget.style.boxShadow = `0 0 50px ${accent}25`}
    onMouseLeave={e => e.currentTarget.style.boxShadow = `0 0 30px ${accent}10`}
  >
    <div style={{
      position: 'absolute', top: 0, right: 0,
      width: 80, height: 80,
      background: `radial-gradient(circle at top right, ${accent}20, transparent)`,
      borderRadius: '0 16px 0 80px',
    }} />
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
      <div style={{
        width: 36, height: 36, borderRadius: 10,
        background: `${accent}20`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color: accent,
      }}>
        <Icon d={icons[icon]} size={17} color={accent} />
      </div>
      {pulse && (
        <span style={{
          width: 8, height: 8, borderRadius: '50%',
          background: accent,
          boxShadow: `0 0 8px ${accent}`,
          animation: 'pulse 1.5s infinite',
          display: 'inline-block',
        }} />
      )}
    </div>
    <div style={{ fontSize: 28, fontWeight: 800, color: '#f0f4f8', fontFamily: 'Space Grotesk, sans-serif', letterSpacing: '-0.5px' }}>
      {value}
    </div>
    <div style={{ fontSize: 12, color: '#718096', marginTop: 4, fontFamily: 'JetBrains Mono, monospace' }}>
      {label}
    </div>
    {sub && <div style={{ fontSize: 11, color: accent, marginTop: 6, opacity: 0.85 }}>{sub}</div>}
  </div>
);

// ─── Anomaly Badge ─────────────────────────────────────────────────────────
const AnomalyBadge = ({ point, index }) => {
  const isAnomaly = point.prediction === 'anomaly';
  const accent = isAnomaly ? '#fc8181' : '#68d391';
  const time = new Date(point.timestamp).toLocaleTimeString();

  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 12,
      padding: '10px 14px',
      borderRadius: 10,
      background: `${accent}08`,
      border: `1px solid ${accent}20`,
      marginBottom: 8,
      animation: index === 0 ? 'slideIn 0.4s ease' : 'none',
      transition: 'all 0.2s',
    }}>
      <div style={{
        width: 8, height: 8, borderRadius: '50%',
        background: isAnomaly ? '#fc8181' : '#68d391',
        boxShadow: `0 0 8px ${accent}`,
        flexShrink: 0,
      }} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontSize: 12, fontFamily: 'JetBrains Mono, monospace',
          color: isAnomaly ? '#fc8181' : '#68d391', fontWeight: 700,
        }}>
          {isAnomaly ? '⚠ ANOMALY DETECTED' : '✓ NORMAL'}
        </div>
        <div style={{ fontSize: 11, color: '#718096', marginTop: 2 }}>
          val: {point.value?.toFixed(2)} · cpu: {point.cpu?.toFixed(1)}% · {time}
        </div>
      </div>
      <div style={{
        fontSize: 11, fontFamily: 'JetBrains Mono, monospace',
        color: accent, fontWeight: 700, flexShrink: 0,
      }}>
        {(point.confidence || 0).toFixed(1)}%
      </div>
    </div>
  );
};

// ─── Gauge ────────────────────────────────────────────────────────────────────
const GaugeChart = ({ value, label, max = 100, color }) => {
  const pct = Math.min(value / max, 1);
  const angle = pct * 180;
  const r = 45;
  const cx = 60, cy = 60;
  const startX = cx - r, startY = cy;
  const endAngle = (angle - 180) * Math.PI / 180;
  const endX = cx + r * Math.cos(endAngle);
  const endY = cy + r * Math.sin(endAngle);
  const large = angle > 180 ? 1 : 0;

  return (
    <div style={{ textAlign: 'center' }}>
      <svg width={120} height={75} viewBox="0 0 120 75">
        <path
          d={`M ${startX} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={10}
          strokeLinecap="round"
        />
        {pct > 0 && (
          <path
            d={`M ${startX} ${cy} A ${r} ${r} 0 ${large} 1 ${endX} ${endY}`}
            fill="none" stroke={color} strokeWidth={10}
            strokeLinecap="round"
            style={{ filter: `drop-shadow(0 0 6px ${color})`, transition: 'all 0.6s ease' }}
          />
        )}
        <text x={cx} y={cy - 6} textAnchor="middle"
          style={{ fontSize: 15, fontWeight: 800, fill: '#f0f4f8', fontFamily: 'Space Grotesk, sans-serif' }}>
          {Math.round(value)}%
        </text>
      </svg>
      <div style={{ fontSize: 11, color: '#718096', fontFamily: 'JetBrains Mono, monospace', marginTop: -10 }}>
        {label}
      </div>
    </div>
  );
};

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const { data, latestPoint, isConnected, anomalyCount } = useWebSocket('ws://localhost:8000/ws/stream');
  const [stats, setStats] = useState({ total_processed: 0, anomaly_rate: 0, model_status: 'loading' });
  const [activeTab, setActiveTab] = useState('overview');
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const fetchStats = () => api.getStats().then(r => setStats(r.data)).catch(() => {});
    fetchStats();
    const iv = setInterval(fetchStats, 5000);
    return () => clearInterval(iv);
  }, []);

  useEffect(() => {
    const iv = setInterval(() => setTick(t => t + 1), 1000);
    return () => clearInterval(iv);
  }, []);

  const recentAnomalies = data.filter(d => d.prediction === 'anomaly').slice(-6).reverse();
  const chartData = data.map((d, i) => ({
    t: new Date(d.timestamp).toLocaleTimeString('en', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    value: d.value,
    cpu: d.cpu,
    memory: d.memory,
    network: d.network,
    score: d.score * 100,
    anomaly: d.prediction === 'anomaly' ? d.value : null,
  }));

  const latestCpu = latestPoint?.cpu ?? 0;
  const latestMem = latestPoint?.memory ?? 0;
  const anomalyRate = stats.anomaly_rate || 0;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;700&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        :root {
          --bg: #050810;
          --surface: #0a0d1a;
          --border: rgba(99,179,237,0.12);
          --blue: #63b3ed;
          --cyan: #4fd1c5;
          --purple: #b794f4;
          --red: #fc8181;
          --green: #68d391;
          --yellow: #f6e05e;
          --text: #e2e8f0;
          --muted: #4a5568;
        }

        body {
          background: var(--bg);
          color: var(--text);
          font-family: 'Space Grotesk', sans-serif;
          min-height: 100vh;
          overflow-x: hidden;
        }

        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(99,179,237,0.3); border-radius: 2px; }

        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(0.85); }
        }

        @keyframes slideIn {
          from { opacity: 0; transform: translateX(-16px); }
          to { opacity: 1; transform: translateX(0); }
        }

        @keyframes scanline {
          0% { transform: translateY(-100%); }
          100% { transform: translateY(100vh); }
        }

        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-8px); }
        }

        @keyframes glow {
          0%, 100% { box-shadow: 0 0 20px rgba(99,179,237,0.1); }
          50% { box-shadow: 0 0 40px rgba(99,179,237,0.25); }
        }

        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }

        .grid-bg {
          background-image:
            linear-gradient(rgba(99,179,237,0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(99,179,237,0.04) 1px, transparent 1px);
          background-size: 40px 40px;
        }

        .scanline-overlay::after {
          content: '';
          position: fixed;
          top: 0; left: 0;
          width: 100%; height: 60px;
          background: linear-gradient(transparent, rgba(99,179,237,0.015), transparent);
          animation: scanline 8s linear infinite;
          pointer-events: none;
          z-index: 0;
        }

        .tab-btn {
          background: none;
          border: none;
          cursor: pointer;
          font-family: 'JetBrains Mono', monospace;
          font-size: 12px;
          padding: 8px 18px;
          border-radius: 8px;
          transition: all 0.2s;
          letter-spacing: 0.5px;
        }

        .tab-btn:hover { background: rgba(255,255,255,0.05); }
        .tab-btn.active {
          background: rgba(99,179,237,0.12);
          color: #63b3ed;
          border: 1px solid rgba(99,179,237,0.3);
        }
        .tab-btn.inactive { color: #4a5568; }

        .section-card {
          background: rgba(255,255,255,0.02);
          border: 1px solid rgba(99,179,237,0.1);
          border-radius: 18px;
          padding: 24px;
          animation: glow 6s ease-in-out infinite;
        }

        .section-label {
          font-family: 'JetBrains Mono', monospace;
          font-size: 10px;
          letter-spacing: 2px;
          text-transform: uppercase;
          color: #4a5568;
          margin-bottom: 16px;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .section-label::after {
          content: '';
          flex: 1;
          height: 1px;
          background: linear-gradient(to right, rgba(99,179,237,0.2), transparent);
        }
      `}</style>

      {/* ── Background ── */}
      <div className="grid-bg scanline-overlay" style={{
        position: 'fixed', inset: 0, zIndex: -1,
      }}>
        {/* Glow orbs */}
        <div style={{
          position: 'absolute', top: '10%', left: '15%',
          width: 400, height: 400,
          background: 'radial-gradient(circle, rgba(99,179,237,0.06) 0%, transparent 70%)',
          filter: 'blur(40px)',
          animation: 'float 8s ease-in-out infinite',
        }} />
        <div style={{
          position: 'absolute', bottom: '20%', right: '10%',
          width: 300, height: 300,
          background: 'radial-gradient(circle, rgba(183,148,244,0.06) 0%, transparent 70%)',
          filter: 'blur(40px)',
          animation: 'float 10s ease-in-out infinite reverse',
        }} />
        <div style={{
          position: 'absolute', top: '60%', left: '50%',
          width: 250, height: 250,
          background: 'radial-gradient(circle, rgba(252,129,129,0.04) 0%, transparent 70%)',
          filter: 'blur(30px)',
        }} />
      </div>

      {/* ── Layout ── */}
      <div style={{ maxWidth: 1400, margin: '0 auto', padding: '0 24px 40px' }}>

        {/* ── Header ── */}
        <header style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '24px 0 32px',
          borderBottom: '1px solid rgba(99,179,237,0.08)',
          marginBottom: 32,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            {/* Logo */}
            <div style={{
              width: 44, height: 44, borderRadius: 12,
              background: 'linear-gradient(135deg, rgba(99,179,237,0.25), rgba(183,148,244,0.15))',
              border: '1px solid rgba(99,179,237,0.35)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              animation: 'glow 3s ease-in-out infinite',
            }}>
              <Icon d={icons.shield} size={22} color="#63b3ed" />
            </div>
            <div>
              <div style={{
                fontSize: 22, fontWeight: 800, letterSpacing: '-0.5px',
                background: 'linear-gradient(135deg, #63b3ed, #b794f4)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
              }}>
                NeuralGuard AI
              </div>
              <div style={{
                fontSize: 11, color: '#4a5568',
                fontFamily: 'JetBrains Mono, monospace', letterSpacing: '1px',
              }}>
                REAL-TIME ANOMALY DETECTION PLATFORM
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            {/* Tabs */}
            <div style={{
              display: 'flex', gap: 4,
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.06)',
              borderRadius: 10, padding: 4,
            }}>
              {['overview', 'metrics', 'alerts'].map(tab => (
                <button key={tab}
                  className={`tab-btn ${activeTab === tab ? 'active' : 'inactive'}`}
                  onClick={() => setActiveTab(tab)}
                  style={{ textTransform: 'capitalize' }}>
                  {tab}
                </button>
              ))}
            </div>

            {/* Connection status */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '8px 16px', borderRadius: 10,
              background: isConnected ? 'rgba(104,211,145,0.08)' : 'rgba(252,129,129,0.08)',
              border: `1px solid ${isConnected ? 'rgba(104,211,145,0.25)' : 'rgba(252,129,129,0.25)'}`,
              fontFamily: 'JetBrains Mono, monospace', fontSize: 11,
              color: isConnected ? '#68d391' : '#fc8181',
            }}>
              <span style={{
                width: 7, height: 7, borderRadius: '50%',
                background: isConnected ? '#68d391' : '#fc8181',
                boxShadow: `0 0 8px ${isConnected ? '#68d391' : '#fc8181'}`,
                animation: isConnected ? 'pulse 1.5s infinite' : 'none',
                display: 'inline-block',
              }} />
              {isConnected ? 'LIVE' : 'OFFLINE'}
            </div>
          </div>
        </header>

        {/* ── Stat Cards ── */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: 16, marginBottom: 28,
        }}>
          <StatCard
            label="TOTAL PROCESSED"
            value={stats.total_processed.toLocaleString()}
            icon="layers"
            accent="#63b3ed"
            sub="since session start"
            pulse={isConnected}
          />
          <StatCard
            label="ANOMALIES DETECTED"
            value={anomalyCount}
            icon="alert"
            accent="#fc8181"
            sub={`${anomalyRate.toFixed(1)}% anomaly rate`}
          />
          <StatCard
            label="LIVE VALUE"
            value={latestPoint?.value?.toFixed(2) ?? '—'}
            icon="activity"
            accent="#4fd1c5"
            sub={latestPoint?.prediction === 'anomaly' ? '⚠ ANOMALOUS' : '✓ normal range'}
            pulse={isConnected}
          />
          <StatCard
            label="MODEL STATUS"
            value={stats.model_status === 'loaded' ? 'ML Active' : 'Rule-Based'}
            icon="brain"
            accent="#b794f4"
            sub="Isolation Forest v2"
          />
          <StatCard
            label="CONFIDENCE"
            value={`${latestPoint?.confidence?.toFixed(1) ?? 0}%`}
            icon="zap"
            accent="#f6e05e"
            sub="prediction confidence"
          />
        </div>

        {/* ── Main Grid ── */}
        {activeTab === 'overview' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 20 }}>
            {/* Left column */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

              {/* Live Stream Chart */}
              <div className="section-card">
                <div className="section-label">
                  <Icon d={icons.activity} size={12} color="#63b3ed" />
                  LIVE DATA STREAM · ANOMALY OVERLAY
                </div>
                <ResponsiveContainer width="100%" height={200}>
                  <AreaChart data={chartData} margin={{ top: 10, right: 10, bottom: 0, left: -10 }}>
                    <defs>
                      <linearGradient id="valGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#63b3ed" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#63b3ed" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                    <XAxis dataKey="t" stroke="#2d3748" tick={{ fill: '#4a5568', fontSize: 10, fontFamily: 'JetBrains Mono' }} interval={9} />
                    <YAxis stroke="#2d3748" tick={{ fill: '#4a5568', fontSize: 10, fontFamily: 'JetBrains Mono' }} />
                    <Tooltip content={<CustomTooltip />} />
                    <ReferenceLine y={80} stroke="rgba(252,129,129,0.3)" strokeDasharray="4 4" />
                    <ReferenceLine y={20} stroke="rgba(252,129,129,0.3)" strokeDasharray="4 4" />
                    <Area type="monotone" dataKey="value" stroke="#63b3ed" fill="url(#valGrad)"
                      strokeWidth={2} dot={false} name="Value" />
                    <Line type="monotone" dataKey="anomaly" stroke="#fc8181" strokeWidth={0}
                      dot={{ fill: '#fc8181', r: 5, strokeWidth: 0, filter: 'drop-shadow(0 0 6px #fc8181)' }}
                      name="Anomaly" connectNulls={false} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              {/* CPU + Memory + Network Row */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                <div className="section-card">
                  <div className="section-label">
                    <Icon d={icons.cpu} size={12} color="#4fd1c5" />
                    CPU & MEMORY
                  </div>
                  <ResponsiveContainer width="100%" height={150}>
                    <LineChart data={chartData} margin={{ top: 5, right: 10, bottom: 0, left: -20 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                      <XAxis dataKey="t" stroke="#2d3748" tick={{ fill: '#4a5568', fontSize: 9, fontFamily: 'JetBrains Mono' }} interval={14} />
                      <YAxis stroke="#2d3748" tick={{ fill: '#4a5568', fontSize: 9, fontFamily: 'JetBrains Mono' }} domain={[0, 100]} />
                      <Tooltip content={<CustomTooltip />} />
                      <Line type="monotone" dataKey="cpu" stroke="#4fd1c5" strokeWidth={1.5} dot={false} name="CPU %" />
                      <Line type="monotone" dataKey="memory" stroke="#b794f4" strokeWidth={1.5} dot={false} name="Memory %" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>

                <div className="section-card">
                  <div className="section-label">
                    <Icon d={icons.wifi} size={12} color="#f6e05e" />
                    NETWORK THROUGHPUT
                  </div>
                  <ResponsiveContainer width="100%" height={150}>
                    <AreaChart data={chartData} margin={{ top: 5, right: 10, bottom: 0, left: -20 }}>
                      <defs>
                        <linearGradient id="netGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#f6e05e" stopOpacity={0.25} />
                          <stop offset="95%" stopColor="#f6e05e" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                      <XAxis dataKey="t" stroke="#2d3748" tick={{ fill: '#4a5568', fontSize: 9, fontFamily: 'JetBrains Mono' }} interval={14} />
                      <YAxis stroke="#2d3748" tick={{ fill: '#4a5568', fontSize: 9, fontFamily: 'JetBrains Mono' }} />
                      <Tooltip content={<CustomTooltip />} />
                      <Area type="monotone" dataKey="network" stroke="#f6e05e" fill="url(#netGrad)"
                        strokeWidth={1.5} dot={false} name="Network MB/s" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Anomaly Score Bar */}
              <div className="section-card">
                <div className="section-label">
                  <Icon d={icons.trending} size={12} color="#fc8181" />
                  ANOMALY SCORE HISTORY
                </div>
                <ResponsiveContainer width="100%" height={130}>
                  <BarChart data={chartData.slice(-30)} margin={{ top: 5, right: 10, bottom: 0, left: -20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                    <XAxis dataKey="t" stroke="#2d3748" tick={false} />
                    <YAxis stroke="#2d3748" tick={{ fill: '#4a5568', fontSize: 9, fontFamily: 'JetBrains Mono' }} domain={[0, 100]} />
                    <Tooltip content={<CustomTooltip />} />
                    <ReferenceLine y={50} stroke="rgba(252,129,129,0.4)" strokeDasharray="4 4" label={{ value: 'THRESHOLD', fill: '#fc8181', fontSize: 9 }} />
                    <Bar dataKey="score" name="Anomaly Score"
                      fill="#63b3ed"
                      radius={[3, 3, 0, 0]}
                      label={false}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Right column */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

              {/* Gauges */}
              <div className="section-card">
                <div className="section-label">
                  <Icon d={icons.cpu} size={12} color="#4fd1c5" />
                  SYSTEM VITALS
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-around', paddingTop: 8 }}>
                  <GaugeChart value={latestCpu} label="CPU" color={latestCpu > 80 ? '#fc8181' : '#4fd1c5'} />
                  <GaugeChart value={latestMem} label="MEM" color={latestMem > 80 ? '#fc8181' : '#b794f4'} />
                  <GaugeChart value={anomalyRate} label="ANOM" color="#fc8181" />
                </div>
              </div>

              {/* Live Alert Feed */}
              <div className="section-card" style={{ flex: 1 }}>
                <div className="section-label">
                  <Icon d={icons.alert} size={12} color="#fc8181" />
                  LIVE EVENT FEED
                  {isConnected && (
                    <span style={{
                      marginLeft: 'auto', marginRight: 0,
                      fontSize: 9, color: '#68d391',
                      animation: 'blink 1s infinite',
                    }}>● STREAMING</span>
                  )}
                </div>
                <div style={{ maxHeight: 380, overflowY: 'auto' }}>
                  {data.slice(-12).reverse().map((point, i) => (
                    <AnomalyBadge key={i} point={point} index={i} />
                  ))}
                  {data.length === 0 && (
                    <div style={{
                      textAlign: 'center', padding: '40px 20px',
                      color: '#4a5568', fontFamily: 'JetBrains Mono, monospace', fontSize: 12,
                    }}>
                      {isConnected ? 'Waiting for data...' : 'Connect to backend to start'}
                    </div>
                  )}
                </div>
              </div>

              {/* Model info */}
              <div className="section-card">
                <div className="section-label">
                  <Icon d={icons.brain} size={12} color="#b794f4" />
                  MODEL INFO
                </div>
                {[
                  ['Algorithm', 'Isolation Forest'],
                  ['Estimators', '200'],
                  ['Contamination', '5%'],
                  ['Features', 'value, cpu, mem, net'],
                  ['Status', stats.model_status],
                ].map(([k, v]) => (
                  <div key={k} style={{
                    display: 'flex', justifyContent: 'space-between',
                    padding: '8px 0',
                    borderBottom: '1px solid rgba(255,255,255,0.04)',
                    fontSize: 12,
                  }}>
                    <span style={{ color: '#4a5568', fontFamily: 'JetBrains Mono, monospace', fontSize: 11 }}>{k}</span>
                    <span style={{ color: '#a0aec0', fontFamily: 'JetBrains Mono, monospace', fontSize: 11 }}>{v}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Metrics Tab */}
        {activeTab === 'metrics' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            <div className="section-card">
              <div className="section-label"><Icon d={icons.activity} size={12} color="#63b3ed" />FULL VALUE STREAM</div>
              <ResponsiveContainer width="100%" height={280}>
                <AreaChart data={chartData} margin={{ top: 10, right: 10, bottom: 0, left: -10 }}>
                  <defs>
                    <linearGradient id="fullGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#b794f4" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#b794f4" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                  <XAxis dataKey="t" stroke="#2d3748" tick={{ fill: '#4a5568', fontSize: 9, fontFamily: 'JetBrains Mono' }} interval={9} />
                  <YAxis stroke="#2d3748" tick={{ fill: '#4a5568', fontSize: 9, fontFamily: 'JetBrains Mono' }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="value" stroke="#b794f4" fill="url(#fullGrad)" strokeWidth={2} dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="section-card">
              <div className="section-label"><Icon d={icons.cpu} size={12} color="#4fd1c5" />SYSTEM METRICS OVER TIME</div>
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={chartData} margin={{ top: 10, right: 10, bottom: 0, left: -10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                  <XAxis dataKey="t" stroke="#2d3748" tick={{ fill: '#4a5568', fontSize: 9, fontFamily: 'JetBrains Mono' }} interval={9} />
                  <YAxis stroke="#2d3748" tick={{ fill: '#4a5568', fontSize: 9, fontFamily: 'JetBrains Mono' }} domain={[0, 100]} />
                  <Tooltip content={<CustomTooltip />} />
                  <Line type="monotone" dataKey="cpu" stroke="#4fd1c5" strokeWidth={2} dot={false} name="CPU %" />
                  <Line type="monotone" dataKey="memory" stroke="#b794f4" strokeWidth={2} dot={false} name="Memory %" />
                  <Line type="monotone" dataKey="score" stroke="#fc8181" strokeWidth={1.5} dot={false} name="Anomaly Score" strokeDasharray="4 2" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Alerts Tab */}
        {activeTab === 'alerts' && (
          <div className="section-card">
            <div className="section-label"><Icon d={icons.alert} size={12} color="#fc8181" />ALL ANOMALY EVENTS</div>
            {recentAnomalies.length === 0
              ? <div style={{ textAlign: 'center', padding: '60px 20px', color: '#4a5568', fontFamily: 'JetBrains Mono, monospace' }}>No anomalies detected yet — system stable ✓</div>
              : recentAnomalies.map((p, i) => <AnomalyBadge key={i} point={p} index={i} />)
            }
          </div>
        )}

        {/* Footer */}
        <footer style={{
          marginTop: 32, textAlign: 'center',
          fontFamily: 'JetBrains Mono, monospace', fontSize: 11,
          color: '#2d3748', letterSpacing: '1px',
        }}>
          NEURALGUARD AI · REAL-TIME ML PLATFORM · {new Date().getFullYear()}
        </footer>
      </div>
    </>
  );
}