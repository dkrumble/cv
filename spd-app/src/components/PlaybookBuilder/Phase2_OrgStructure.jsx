import { useState } from 'react';

const SHIFT_NAMES = ['Day', 'Evening', 'Night', 'Weekend'];
const ROLE_SUGGESTIONS = ['Decon Tech', 'Assembly Tech', 'Sterilizer Operator', 'Charge Supervisor', 'Instrument Specialist', 'Lead Technician', 'OR Liaison'];

function computeTotalFTE(shifts) {
  return shifts.reduce((sum, s) => sum + s.roles.reduce((r, role) => r + (parseInt(role.count) || 0), 0), 0);
}

export default function Phase2({ data, onChange }) {
  const shifts = data.shifts || [];
  const [newShiftName, setNewShiftName] = useState('');

  const setShifts = (next) => onChange({ ...data, shifts: next, totalFTE: computeTotalFTE(next) });

  const addShift = () => {
    const name = newShiftName.trim() || `Shift ${shifts.length + 1}`;
    if (shifts.find(s => s.name === name)) return;
    setShifts([...shifts, { name, roles: [{ title: 'Decon Tech', count: 1, notes: '' }] }]);
    setNewShiftName('');
  };

  const removeShift = (idx) => setShifts(shifts.filter((_, i) => i !== idx));

  const addRole = (shiftIdx) => {
    const next = shifts.map((s, i) =>
      i === shiftIdx ? { ...s, roles: [...s.roles, { title: '', count: 1, notes: '' }] } : s
    );
    setShifts(next);
  };

  const removeRole = (shiftIdx, roleIdx) => {
    const next = shifts.map((s, i) =>
      i === shiftIdx ? { ...s, roles: s.roles.filter((_, ri) => ri !== roleIdx) } : s
    );
    setShifts(next);
  };

  const updateRole = (shiftIdx, roleIdx, field, value) => {
    const next = shifts.map((s, i) =>
      i === shiftIdx ? {
        ...s,
        roles: s.roles.map((r, ri) => ri === roleIdx ? { ...r, [field]: value } : r),
      } : s
    );
    setShifts(next);
  };

  return (
    <div>
      <div className="wizard-phase-title">Phase 2: Organizational Structure</div>
      <div className="wizard-phase-subtitle">Define your shift structure and roles per shift.</div>

      <div className="flex items-center gap-3 mb-4">
        <input
          className="form-input"
          style={{ maxWidth: 200 }}
          value={newShiftName}
          onChange={e => setNewShiftName(e.target.value)}
          placeholder="Shift name (e.g. Day)"
          list="shift-suggestions"
        />
        <datalist id="shift-suggestions">
          {SHIFT_NAMES.map(s => <option key={s} value={s} />)}
        </datalist>
        <button className="btn btn-primary" onClick={addShift}>+ Add Shift</button>
      </div>

      {shifts.length === 0 && (
        <div className="card card-sm text-center" style={{ color: 'var(--text-muted)', padding: '32px' }}>
          No shifts added yet. Add a shift to get started.
        </div>
      )}

      {shifts.map((shift, si) => (
        <div key={si} className="card mb-4">
          <div className="card-header">
            <span className="card-title">{shift.name} Shift</span>
            <div className="flex gap-2 items-center">
              <span className="badge badge-blue">{shift.roles.reduce((s, r) => s + (parseInt(r.count) || 0), 0)} FTE</span>
              <button className="btn btn-sm btn-danger" onClick={() => removeShift(si)}>Remove Shift</button>
            </div>
          </div>

          <table className="data-table">
            <thead>
              <tr>
                <th>Role / Title</th>
                <th style={{ width: 80 }}>Headcount</th>
                <th>Notes</th>
                <th style={{ width: 40 }}></th>
              </tr>
            </thead>
            <tbody>
              {shift.roles.map((role, ri) => (
                <tr key={ri}>
                  <td>
                    <input
                      className="form-input"
                      value={role.title}
                      onChange={e => updateRole(si, ri, 'title', e.target.value)}
                      list={`role-list-${si}`}
                      placeholder="Role title"
                    />
                    <datalist id={`role-list-${si}`}>
                      {ROLE_SUGGESTIONS.map(r => <option key={r} value={r} />)}
                    </datalist>
                  </td>
                  <td>
                    <input
                      className="form-input"
                      type="number"
                      min="0"
                      style={{ width: 70 }}
                      value={role.count}
                      onChange={e => updateRole(si, ri, 'count', parseInt(e.target.value) || 0)}
                    />
                  </td>
                  <td>
                    <input
                      className="form-input"
                      value={role.notes}
                      onChange={e => updateRole(si, ri, 'notes', e.target.value)}
                      placeholder="Optional notes"
                    />
                  </td>
                  <td>
                    <button className="btn btn-sm btn-ghost" onClick={() => removeRole(si, ri)} title="Remove role">✕</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <button className="btn btn-ghost btn-sm mt-2" onClick={() => addRole(si)}>+ Add Role</button>
        </div>
      ))}

      {shifts.length > 0 && (
        <div className="card card-sm flex items-center justify-between">
          <span className="text-muted text-sm">Total FTE Across All Shifts</span>
          <span className="font-bold" style={{ fontSize: 20, color: 'var(--teal-light)' }}>{computeTotalFTE(shifts)}</span>
        </div>
      )}
    </div>
  );
}
