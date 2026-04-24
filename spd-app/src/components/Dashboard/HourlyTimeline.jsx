import { useState } from 'react';
import { useApp } from '../../context/AppContext';

const HOUR_SLOTS = [
  '7–8 AM','8–9 AM','9–10 AM','10–11 AM','11–12 PM',
  '12–1 PM','1–2 PM','2–3 PM','3–4 PM',
];

export default function HourlyTimeline() {
  const { liveData, setLiveData } = useApp();
  const [newRow, setNewRow] = useState({ hour: '', deconRate: '', assemblyTPH: '', backlog: '', notes: '' });

  const timeline = liveData.hourlyTimeline || [];

  const addRow = () => {
    if (!newRow.hour) return;
    const row = {
      hour: newRow.hour,
      deconRate:   parseFloat(newRow.deconRate) || 0,
      assemblyTPH: parseFloat(newRow.assemblyTPH) || 0,
      backlog:     parseInt(newRow.backlog) || 0,
      notes:       newRow.notes,
    };
    setLiveData(l => ({ ...l, hourlyTimeline: [...(l.hourlyTimeline || []), row] }));
    setNewRow({ hour: '', deconRate: '', assemblyTPH: '', backlog: '', notes: '' });
  };

  const removeRow = (i) => {
    setLiveData(l => ({ ...l, hourlyTimeline: l.hourlyTimeline.filter((_, idx) => idx !== i) }));
  };

  const updateRow = (i, field, value) => {
    setLiveData(l => ({
      ...l,
      hourlyTimeline: l.hourlyTimeline.map((r, idx) =>
        idx === i ? { ...r, [field]: value } : r
      ),
    }));
  };

  const tp = liveData.throughput || {};
  const deconTarget = tp.decon?.target || 15;
  const assemblyTarget = tp.assembly?.target || 20;

  return (
    <div className="card section-gap">
      <div className="card-header">
        <span className="section-title">Hourly Timeline Breakdown</span>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>Hour</th>
              <th>Decon Rate (loads/hr)</th>
              <th>Assembly TPH (trays/hr)</th>
              <th>Backlog</th>
              <th>Notes</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {timeline.map((row, i) => {
              const isLast = i === timeline.length - 1;
              const deconPct  = deconTarget ? row.deconRate / deconTarget : 1;
              const asmPct    = assemblyTarget ? row.assemblyTPH / assemblyTarget : 1;
              return (
                <tr key={i} style={isLast ? { background: 'rgba(14,116,144,0.1)' } : {}}>
                  <td>
                    {isLast
                      ? <span className="badge badge-blue">▶ {row.hour}</span>
                      : row.hour
                    }
                  </td>
                  <td>
                    <input
                      className="form-input"
                      type="number" min="0"
                      style={{ width: 80 }}
                      value={row.deconRate}
                      onChange={e => updateRow(i, 'deconRate', parseFloat(e.target.value) || 0)}
                    />
                    <span className="text-xs ml-2" style={{ color: deconPct >= 0.95 ? 'var(--green-light)' : deconPct >= 0.8 ? 'var(--amber-light)' : 'var(--red-light)' }}>
                      {(deconPct * 100).toFixed(0)}%
                    </span>
                  </td>
                  <td>
                    <input
                      className="form-input"
                      type="number" min="0"
                      style={{ width: 80 }}
                      value={row.assemblyTPH}
                      onChange={e => updateRow(i, 'assemblyTPH', parseFloat(e.target.value) || 0)}
                    />
                    <span className="text-xs ml-2" style={{ color: asmPct >= 0.95 ? 'var(--green-light)' : asmPct >= 0.8 ? 'var(--amber-light)' : 'var(--red-light)' }}>
                      {(asmPct * 100).toFixed(0)}%
                    </span>
                  </td>
                  <td>
                    <input
                      className="form-input"
                      type="number" min="0"
                      style={{ width: 80 }}
                      value={row.backlog}
                      onChange={e => updateRow(i, 'backlog', parseInt(e.target.value) || 0)}
                    />
                  </td>
                  <td>
                    <input
                      className="form-input"
                      value={row.notes}
                      style={{ maxWidth: 160 }}
                      onChange={e => updateRow(i, 'notes', e.target.value)}
                      placeholder="—"
                    />
                  </td>
                  <td>
                    <button className="btn btn-sm btn-ghost" onClick={() => removeRow(i)}>✕</button>
                  </td>
                </tr>
              );
            })}
            {/* Add row */}
            <tr style={{ background: 'var(--surface-3)' }}>
              <td>
                <select
                  className="form-select"
                  style={{ width: 110 }}
                  value={newRow.hour}
                  onChange={e => setNewRow(n => ({ ...n, hour: e.target.value }))}
                >
                  <option value="">Select…</option>
                  {HOUR_SLOTS.filter(h => !timeline.find(r => r.hour === h)).map(h => (
                    <option key={h} value={h}>{h}</option>
                  ))}
                </select>
              </td>
              <td>
                <input className="form-input" type="number" min="0" style={{ width: 80 }}
                  placeholder="—" value={newRow.deconRate}
                  onChange={e => setNewRow(n => ({ ...n, deconRate: e.target.value }))} />
              </td>
              <td>
                <input className="form-input" type="number" min="0" style={{ width: 80 }}
                  placeholder="—" value={newRow.assemblyTPH}
                  onChange={e => setNewRow(n => ({ ...n, assemblyTPH: e.target.value }))} />
              </td>
              <td>
                <input className="form-input" type="number" min="0" style={{ width: 80 }}
                  placeholder="—" value={newRow.backlog}
                  onChange={e => setNewRow(n => ({ ...n, backlog: e.target.value }))} />
              </td>
              <td>
                <input className="form-input" style={{ maxWidth: 160 }}
                  placeholder="Notes" value={newRow.notes}
                  onChange={e => setNewRow(n => ({ ...n, notes: e.target.value }))} />
              </td>
              <td>
                <button className="btn btn-primary btn-sm" onClick={addRow}>+ Add</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
