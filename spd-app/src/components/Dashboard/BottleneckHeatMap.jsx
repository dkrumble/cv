import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import Modal from '../shared/Modal';

function heatColor(pct) {
  if (pct >= 0.80) return 'red';
  if (pct >= 0.60) return 'amber';
  return 'green';
}

const ZONE_LABELS = {
  decon:         'Decon Washers',
  assembly:      'Assembly Stations',
  sterilization: 'Sterilizers',
};

export default function BottleneckHeatMap() {
  const { liveData, setLiveData } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [draft, setDraft] = useState(null);

  const equipment = liveData.equipment || {};

  const openEdit = () => {
    setDraft(JSON.parse(JSON.stringify(equipment)));
    setShowModal(true);
  };

  const save = () => {
    setLiveData(l => ({ ...l, equipment: draft }));
    setShowModal(false);
  };

  return (
    <>
      <div className="card section-gap">
        <div className="card-header">
          <span className="section-title">Bottleneck Heat Map</span>
          <button className="btn btn-sm btn-secondary" onClick={openEdit}>Update Equipment</button>
        </div>
        <div className="text-xs text-muted mb-3">Station utilization — green &lt;60%, amber 60–80%, red 80%+</div>

        {Object.entries(ZONE_LABELS).map(([key, label]) => {
          const eq = equipment[key] || { active: 0, total: 1 };
          const pct = eq.total > 0 ? eq.active / eq.total : 0;
          const color = heatColor(pct);
          return (
            <div key={key} className="heat-bar-row">
              <span className="heat-bar-label">{label}</span>
              <div className="heat-bar-track">
                <div
                  className={`heat-bar-fill ${color}`}
                  style={{ width: `${Math.min(100, pct * 100).toFixed(1)}%` }}
                />
              </div>
              <span className={`heat-bar-pct color-${color}`}>
                {(pct * 100).toFixed(0)}%
              </span>
            </div>
          );
        })}

        <div className="divider" />
        <div className="dashboard-grid grid-3">
          {Object.entries(ZONE_LABELS).map(([key, label]) => {
            const eq = equipment[key] || { active: 0, total: 0 };
            const pct = eq.total > 0 ? eq.active / eq.total : 0;
            const color = heatColor(pct);
            return (
              <div key={key} className="text-center" style={{ padding: '8px 0' }}>
                <div className={`font-bold color-${color}`} style={{ fontSize: 22 }}>{eq.active}</div>
                <div className="text-xs text-muted">of {eq.total} active</div>
                <div className="text-xs text-muted">{label}</div>
              </div>
            );
          })}
        </div>
      </div>

      {showModal && draft && (
        <Modal
          title="Update Equipment Utilization"
          onClose={() => setShowModal(false)}
          actions={
            <>
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={save}>Save</button>
            </>
          }
        >
          {Object.entries(ZONE_LABELS).map(([key, label]) => {
            const eq = draft[key] || { active: 0, total: 0 };
            return (
              <div key={key} className="mb-4">
                <div className="font-bold mb-2">{label}</div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Active / Running</label>
                    <input className="form-input" type="number" min="0"
                      value={eq.active}
                      onChange={e => setDraft(d => ({ ...d, [key]: { ...d[key], active: parseFloat(e.target.value) || 0 } }))} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Total Available</label>
                    <input className="form-input" type="number" min="0"
                      value={eq.total}
                      onChange={e => setDraft(d => ({ ...d, [key]: { ...d[key], total: parseFloat(e.target.value) || 0 } }))} />
                  </div>
                </div>
              </div>
            );
          })}
        </Modal>
      )}
    </>
  );
}
