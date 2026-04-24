import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  LineChart, Line, ResponsiveContainer, Tooltip,
} from 'recharts';

const ZONE_CONFIG = {
  decon:         { label: 'Decontamination', unit: 'loads/hr', color: '#0E7490', key: 'decon' },
  assembly:      { label: 'Assembly',         unit: 'trays/hr', color: '#D97706', key: 'assembly' },
  sterilization: { label: 'Sterilization',    unit: 'loads/hr', color: '#059669', key: 'sterilization' },
};

function pctColor(pct) {
  if (pct >= 0.95) return 'var(--green-light)';
  if (pct >= 0.80) return 'var(--amber-light)';
  return 'var(--red-light)';
}

function Sparkline({ data, color }) {
  const points = data.map((v, i) => ({ v, i }));
  return (
    <ResponsiveContainer width="100%" height={40}>
      <LineChart data={points}>
        <Line type="monotone" dataKey="v" stroke={color} strokeWidth={2} dot={false} />
        <Tooltip
          content={({ payload }) =>
            payload?.[0] ? <div style={{ background: 'var(--surface-3)', padding: '2px 6px', borderRadius: 4, fontSize: 11 }}>{payload[0].value}</div> : null
          }
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

export default function ThroughputCards() {
  const { liveData, setLiveData } = useApp();
  const throughput = liveData.throughput || {};
  const [editKey, setEditKey] = useState(null);
  const [editVal, setEditVal] = useState('');

  const openEdit = (key) => {
    setEditKey(key);
    setEditVal(String(throughput[key]?.current || ''));
  };

  const saveEdit = () => {
    if (!editKey) return;
    const val = parseFloat(editVal) || 0;
    const ts = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setLiveData(l => ({
      ...l,
      throughput: {
        ...l.throughput,
        [editKey]: { ...l.throughput[editKey], current: val, timestamp: ts },
      },
    }));
    setEditKey(null);
  };

  return (
    <div>
      <div className="section-title">Throughput vs. Benchmark</div>
      <div className="dashboard-grid grid-3 section-gap">
        {Object.entries(ZONE_CONFIG).map(([key, cfg]) => {
          const t = throughput[key] || {};
          const pct = t.target ? t.current / t.target : 1;
          const isEditing = editKey === key;

          // Build sparkline history (mock hourly for demo)
          const history = (liveData.hourlyTimeline || []).map(h => {
            if (key === 'decon') return h.deconRate;
            if (key === 'assembly') return h.assemblyTPH;
            return t.current;
          });
          if (history.length < 2) history.push(t.current, t.current);

          return (
            <div className="metric-card" key={key} style={{ borderTop: `3px solid ${cfg.color}` }}>
              <div className="metric-label">{cfg.label}</div>
              <div className="metric-big" style={{ color: pctColor(pct) }}>
                {isEditing ? (
                  <input
                    className="form-input"
                    type="number"
                    autoFocus
                    style={{ width: 100, fontSize: 24, fontWeight: 800, padding: '4px 8px' }}
                    value={editVal}
                    onChange={e => setEditVal(e.target.value)}
                    onBlur={saveEdit}
                    onKeyDown={e => { if (e.key === 'Enter') saveEdit(); if (e.key === 'Escape') setEditKey(null); }}
                  />
                ) : (
                  <span
                    onClick={() => openEdit(key)}
                    title="Click to update"
                    style={{ cursor: 'pointer', borderBottom: '1px dashed currentColor' }}
                  >
                    {t.current}
                  </span>
                )}
                <span style={{ fontSize: 14, fontWeight: 400, color: 'var(--text-muted)', marginLeft: 4 }}>{cfg.unit}</span>
              </div>

              <div className="flex justify-between items-center mb-2">
                <span className="metric-sub">Target: {t.target} {cfg.unit}</span>
                <span className="metric-pct" style={{ color: pctColor(pct) }}>
                  {(pct * 100).toFixed(0)}%
                  {pct >= 0.95 ? ' ✓' : pct >= 0.80 ? ' ⚠' : ' ✕'}
                </span>
              </div>

              <Sparkline data={history} color={cfg.color} />
              <div className="text-xs text-muted mt-1">Last 4 hours — updated {t.timestamp || '—'}</div>
              <button className="btn btn-ghost btn-sm mt-2 w-full" onClick={() => openEdit(key)}>
                Update Reading
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
