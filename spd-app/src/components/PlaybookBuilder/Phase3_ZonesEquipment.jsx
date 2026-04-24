import { useState } from 'react';

const DEFAULT_ZONES = ['Decontamination', 'Assembly', 'Sterilization', 'Storage', 'Point-of-Use'];
const EQUIP_SUGGESTIONS = {
  Decontamination: ['Washer-Disinfector', 'Ultrasonic', 'Manual Soak Tank', 'Rinse Station'],
  Assembly:        ['Work Station', 'Inspection Station', 'Storage Cabinet', 'Lighted Magnifier'],
  Sterilization:   ['Steam Autoclave', 'Low-Temp Sterilizer', 'EO Sterilizer', 'Flash Sterilizer'],
  Storage:         ['Shelving Unit', 'Pass-Through Cabinet', 'Climate Control'],
  'Point-of-Use':  ['Instrument Container', 'Soaking Basin', 'Cart'],
};

function ZoneCard({ zone, zoneIdx, onUpdate, onRemove }) {
  const [collapsed, setCollapsed] = useState(false);

  const setEquip = (equip) => onUpdate({ ...zone, equipment: equip });

  const addEquip = () => setEquip([...zone.equipment, { type: '', count: 1, model: '' }]);

  const removeEquip = (i) => setEquip(zone.equipment.filter((_, idx) => idx !== i));

  const updateEquip = (i, field, value) => setEquip(
    zone.equipment.map((e, idx) => idx === i ? { ...e, [field]: value } : e)
  );

  const suggestions = EQUIP_SUGGESTIONS[zone.name] || [];

  return (
    <div className="card mb-3">
      <div className="card-header" style={{ cursor: 'pointer' }} onClick={() => setCollapsed(!collapsed)}>
        <div className="flex items-center gap-3">
          <span style={{ fontSize: 10, color: 'var(--text-dim)' }}>{collapsed ? '▶' : '▼'}</span>
          <span className="card-title">{zone.name}</span>
          <span className="badge badge-blue">{zone.equipment.length} item{zone.equipment.length !== 1 ? 's' : ''}</span>
        </div>
        <button className="btn btn-sm btn-danger" onClick={e => { e.stopPropagation(); onRemove(); }}>Remove Zone</button>
      </div>

      {!collapsed && (
        <>
          <div className="form-group mb-3">
            <label className="form-label">Zone Name</label>
            <input
              className="form-input"
              style={{ maxWidth: 280 }}
              value={zone.name}
              onChange={e => onUpdate({ ...zone, name: e.target.value })}
            />
          </div>

          <table className="data-table mb-2">
            <thead>
              <tr>
                <th>Equipment Type</th>
                <th style={{ width: 80 }}>Count</th>
                <th>Model / Brand</th>
                <th style={{ width: 40 }}></th>
              </tr>
            </thead>
            <tbody>
              {zone.equipment.map((eq, i) => (
                <tr key={i}>
                  <td>
                    <input
                      className="form-input"
                      value={eq.type}
                      onChange={e => updateEquip(i, 'type', e.target.value)}
                      list={`equip-list-${zoneIdx}`}
                      placeholder="Equipment type"
                    />
                    <datalist id={`equip-list-${zoneIdx}`}>
                      {suggestions.map(s => <option key={s} value={s} />)}
                    </datalist>
                  </td>
                  <td>
                    <input
                      className="form-input"
                      type="number" min="0"
                      style={{ width: 70 }}
                      value={eq.count}
                      onChange={e => updateEquip(i, 'count', parseInt(e.target.value) || 0)}
                    />
                  </td>
                  <td>
                    <input
                      className="form-input"
                      value={eq.model}
                      onChange={e => updateEquip(i, 'model', e.target.value)}
                      placeholder="Optional model"
                    />
                  </td>
                  <td>
                    <button className="btn btn-sm btn-ghost" onClick={() => removeEquip(i)}>✕</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <button className="btn btn-ghost btn-sm" onClick={addEquip}>+ Add Equipment</button>
        </>
      )}
    </div>
  );
}

export default function Phase3({ data, onChange }) {
  const zones = data.zones || [];
  const [newZoneName, setNewZoneName] = useState('');

  const setZones = (z) => onChange({ ...data, zones: z });

  const addZone = () => {
    const name = newZoneName.trim() || `Zone ${zones.length + 1}`;
    setZones([...zones, { name, equipment: [] }]);
    setNewZoneName('');
  };

  const removeZone = (i) => setZones(zones.filter((_, idx) => idx !== i));
  const updateZone = (i, val) => setZones(zones.map((z, idx) => idx === i ? val : z));

  return (
    <div>
      <div className="wizard-phase-title">Phase 3: Zones & Equipment</div>
      <div className="wizard-phase-subtitle">Define your physical SPD layout and equipment inventory.</div>

      <div className="flex items-center gap-3 mb-4">
        <input
          className="form-input"
          style={{ maxWidth: 220 }}
          value={newZoneName}
          onChange={e => setNewZoneName(e.target.value)}
          placeholder="Zone name"
          list="zone-suggestions"
        />
        <datalist id="zone-suggestions">
          {DEFAULT_ZONES.map(z => <option key={z} value={z} />)}
        </datalist>
        <button className="btn btn-primary" onClick={addZone}>+ Add Zone</button>
      </div>

      {zones.length === 0 ? (
        <div className="card card-sm text-center" style={{ color: 'var(--text-muted)', padding: '32px' }}>
          No zones added yet. Add a zone to define your SPD layout.
        </div>
      ) : (
        zones.map((zone, i) => (
          <ZoneCard
            key={i}
            zone={zone}
            zoneIdx={i}
            onUpdate={(v) => updateZone(i, v)}
            onRemove={() => removeZone(i)}
          />
        ))
      )}
    </div>
  );
}
