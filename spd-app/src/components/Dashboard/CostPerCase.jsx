import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ReferenceLine, ResponsiveContainer,
} from 'recharts';

export default function CostPerCase() {
  const { liveData, setLiveData, playbook } = useApp();
  const [newEntry, setNewEntry] = useState({ date: '', value: '' });

  const costData   = liveData.costPerCase || {};
  const current    = costData.current ?? 42;
  const target     = costData.target ?? (
    (playbook?.benchmarks?.costPerCase?.labor || 0) +
    (playbook?.benchmarks?.costPerCase?.materials || 0) +
    (playbook?.benchmarks?.costPerCase?.utilities || 0)
  ) || 42;
  const history    = costData.history || [];
  const variance   = current - target;
  const variancePct = target ? ((variance / target) * 100).toFixed(1) : 0;

  const addEntry = () => {
    if (!newEntry.date || !newEntry.value) return;
    const val = parseFloat(newEntry.value);
    if (isNaN(val)) return;
    const newHistory = [...history, { date: newEntry.date, value: val }];
    setLiveData(l => ({
      ...l,
      costPerCase: { ...l.costPerCase, history: newHistory, current: val },
    }));
    setNewEntry({ date: '', value: '' });
  };

  return (
    <div className="card section-gap">
      <div className="card-header">
        <span className="section-title">Cost Per Case (Trending)</span>
      </div>

      <div className="dashboard-grid grid-3 mb-4">
        <div className="text-center">
          <div className="metric-label">Current</div>
          <div className="metric-big" style={{ color: variance > 0 ? 'var(--amber-light)' : 'var(--green-light)', fontSize: 28 }}>
            ${current.toFixed(2)}
          </div>
        </div>
        <div className="text-center">
          <div className="metric-label">Target</div>
          <div className="metric-big" style={{ color: 'var(--text-muted)', fontSize: 28 }}>
            ${target.toFixed(2)}
          </div>
        </div>
        <div className="text-center">
          <div className="metric-label">Variance</div>
          <div className="metric-big" style={{ color: variance > 0 ? 'var(--red-light)' : 'var(--green-light)', fontSize: 28 }}>
            {variance > 0 ? '+' : ''}{variance.toFixed(2)}
            <span style={{ fontSize: 13, fontWeight: 500, marginLeft: 4 }}>({variance > 0 ? '+' : ''}{variancePct}%)</span>
          </div>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={history} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
          <XAxis dataKey="date" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
          <YAxis
            tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
            tickFormatter={v => `$${v}`}
            domain={['auto', 'auto']}
          />
          <Tooltip
            formatter={(v) => [`$${v.toFixed(2)}`, 'Cost/Case']}
            contentStyle={{ background: 'var(--surface-2)', border: '1px solid var(--border)', borderRadius: 8 }}
            labelStyle={{ color: 'var(--text-muted)' }}
          />
          <Legend wrapperStyle={{ fontSize: 11, color: 'var(--text-muted)' }} />
          <ReferenceLine y={target} stroke="var(--green)" strokeDasharray="6 3" label={{ value: `Target $${target}`, fill: 'var(--green-light)', fontSize: 10 }} />
          <Line
            type="monotone"
            dataKey="value"
            stroke="var(--red)"
            strokeWidth={2}
            dot={{ fill: 'var(--red)', r: 3 }}
            activeDot={{ r: 5 }}
            name="Actual Cost/Case"
          />
        </LineChart>
      </ResponsiveContainer>

      <div className="divider" />
      <div className="flex items-center gap-3 flex-wrap">
        <span className="text-muted text-sm">Add data point:</span>
        <input
          className="form-input"
          type="text"
          style={{ maxWidth: 100 }}
          placeholder="Date (MM-DD)"
          value={newEntry.date}
          onChange={e => setNewEntry(n => ({ ...n, date: e.target.value }))}
        />
        <input
          className="form-input"
          type="number"
          style={{ maxWidth: 100 }}
          placeholder="$/case"
          value={newEntry.value}
          onChange={e => setNewEntry(n => ({ ...n, value: e.target.value }))}
        />
        <button className="btn btn-primary btn-sm" onClick={addEntry}>Add</button>
      </div>
    </div>
  );
}
