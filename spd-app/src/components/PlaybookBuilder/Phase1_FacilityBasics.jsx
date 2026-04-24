export default function Phase1({ data, onChange }) {
  const set = (field, value) => onChange({ ...data, [field]: value });

  return (
    <div>
      <div className="wizard-phase-title">Phase 1: Facility Basics</div>
      <div className="wizard-phase-subtitle">Enter the core details about your facility and department.</div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Facility Name *</label>
          <input className="form-input" value={data.name || ''} onChange={e => set('name', e.target.value)} placeholder="e.g. Mercy Oklahoma City" />
        </div>
        <div className="form-group">
          <label className="form-label">Department Name *</label>
          <input className="form-input" value={data.department || ''} onChange={e => set('department', e.target.value)} placeholder="e.g. Sterile Processing Department" />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Location / Region</label>
          <input className="form-input" value={data.location || ''} onChange={e => set('location', e.target.value)} placeholder="e.g. Oklahoma City, OK" />
        </div>
        <div className="form-group">
          <label className="form-label">Facility Bed Count</label>
          <input className="form-input" type="number" min="0" value={data.bedCount || ''} onChange={e => set('bedCount', parseInt(e.target.value) || '')} placeholder="450" />
        </div>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label className="form-label">SPD Manager Name *</label>
          <input className="form-input" value={data.manager || ''} onChange={e => set('manager', e.target.value)} placeholder="e.g. Sarah Johnson" />
        </div>
        <div className="form-group">
          <label className="form-label">Contact Email</label>
          <input className="form-input" type="email" value={data.email || ''} onChange={e => set('email', e.target.value)} placeholder="manager@hospital.org" />
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">Created Date</label>
        <input className="form-input" value={data.createdDate || new Date().toISOString().slice(0, 10)} readOnly style={{ opacity: 0.6, cursor: 'not-allowed' }} />
      </div>
    </div>
  );
}
