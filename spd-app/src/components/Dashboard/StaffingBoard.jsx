import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import Modal from '../shared/Modal';

function staffColor(scheduled, clocked_in) {
  const diff = clocked_in - scheduled;
  if (diff >= 0) return 'green';
  if (diff === -1) return 'amber';
  return 'red';
}

function staffIcon(scheduled, clocked_in) {
  const diff = clocked_in - scheduled;
  if (diff >= 0) return '✓';
  if (diff === -1) return '⚠';
  return '✕';
}

export default function StaffingBoard() {
  const { liveData, setLiveData } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [draft, setDraft] = useState(null);

  const staffing = liveData.staffing || {};
  const roles = Object.entries(staffing);

  const totalScheduled = roles.reduce((s, [, r]) => s + (r.scheduled || 0), 0);
  const totalClockedIn = roles.reduce((s, [, r]) => s + (r.clocked_in || 0), 0);

  const openEdit = () => {
    setDraft(JSON.parse(JSON.stringify(staffing)));
    setShowModal(true);
  };

  const updateDraft = (role, field, value) => {
    setDraft(d => ({ ...d, [role]: { ...d[role], [field]: parseInt(value) || 0 } }));
  };

  const addRole = () => {
    setDraft(d => ({ ...d, [`New Role ${Object.keys(d).length + 1}`]: { scheduled: 1, clocked_in: 1 } }));
  };

  const removeRole = (role) => {
    const d = { ...draft };
    delete d[role];
    setDraft(d);
  };

  const save = () => {
    setLiveData(l => ({ ...l, staffing: draft }));
    setShowModal(false);
  };

  return (
    <>
      <div className="card section-gap">
        <div className="card-header">
          <span className="section-title">Live Staffing Board</span>
          <button className="btn btn-secondary btn-sm" onClick={openEdit}>Edit Staffing</button>
        </div>

        <table className="data-table">
          <thead>
            <tr>
              <th>Role</th>
              <th>Scheduled</th>
              <th>Clocked In</th>
              <th>Status</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody>
            {roles.map(([role, data]) => {
              const color = staffColor(data.scheduled, data.clocked_in);
              const icon  = staffIcon(data.scheduled, data.clocked_in);
              const diff  = data.clocked_in - data.scheduled;
              return (
                <tr key={role}>
                  <td>{role}</td>
                  <td>{data.scheduled}</td>
                  <td>
                    <span className={`color-${color} font-bold`}>{data.clocked_in}</span>
                  </td>
                  <td>
                    <span className={`badge badge-${color}`}>
                      <span className={`status-dot status-${color}`} />
                      {icon}
                    </span>
                  </td>
                  <td className="text-muted">
                    {diff < 0 ? `${Math.abs(diff)} call-out${Math.abs(diff) > 1 ? 's' : ''}` : diff > 0 ? `+${diff} extra` : '—'}
                  </td>
                </tr>
              );
            })}
            <tr className="total-row">
              <td>Total</td>
              <td>{totalScheduled}</td>
              <td>
                <span className={`color-${staffColor(totalScheduled, totalClockedIn)} font-bold`}>
                  {totalClockedIn}
                </span>
              </td>
              <td>
                <span className={`badge badge-${staffColor(totalScheduled, totalClockedIn)}`}>
                  {totalClockedIn}/{totalScheduled}
                </span>
              </td>
              <td className="text-muted">—</td>
            </tr>
          </tbody>
        </table>
      </div>

      {showModal && draft && (
        <Modal
          title="Edit Staffing"
          onClose={() => setShowModal(false)}
          actions={
            <>
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={save}>Save Changes</button>
            </>
          }
        >
          <table className="data-table mb-3">
            <thead>
              <tr>
                <th>Role</th>
                <th>Scheduled</th>
                <th>Clocked In</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(draft).map(([role, r]) => (
                <tr key={role}>
                  <td>{role}</td>
                  <td>
                    <input className="form-input" type="number" min="0" style={{ width: 70 }}
                      value={r.scheduled} onChange={e => updateDraft(role, 'scheduled', e.target.value)} />
                  </td>
                  <td>
                    <input className="form-input" type="number" min="0" style={{ width: 70 }}
                      value={r.clocked_in} onChange={e => updateDraft(role, 'clocked_in', e.target.value)} />
                  </td>
                  <td>
                    <button className="btn btn-sm btn-ghost" onClick={() => removeRole(role)}>✕</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <button className="btn btn-ghost btn-sm" onClick={addRole}>+ Add Role</button>
        </Modal>
      )}
    </>
  );
}
