import { HSPA_DEFAULTS } from '../../data/mockData';

function Num({ label, value, onChange, unit, hint }) {
  return (
    <div className="form-group">
      <label className="form-label">{label}</label>
      <div className="flex items-center gap-2">
        <input
          className="form-input"
          type="number" min="0" step="0.1"
          style={{ maxWidth: 120 }}
          value={value ?? ''}
          onChange={e => onChange(parseFloat(e.target.value) || 0)}
        />
        {unit && <span className="text-muted text-sm">{unit}</span>}
      </div>
      {hint && <div className="text-xs text-muted mt-1">HSPA baseline: {hint}</div>}
    </div>
  );
}

export default function Phase5({ data, onChange }) {
  const bm = data.benchmarks || HSPA_DEFAULTS;

  const set = (section, field, value) =>
    onChange({
      ...data,
      benchmarks: {
        ...bm,
        [section]: { ...bm[section], [field]: value },
      },
    });

  return (
    <div>
      <div className="wizard-phase-title">Phase 5: Benchmarks & Capacity</div>
      <div className="wizard-phase-subtitle">
        Set operational benchmarks. HSPA/AAMI baseline defaults are shown — override with your facility's actual numbers.
      </div>

      <div className="dashboard-grid grid-3 mb-4">
        {/* Decon */}
        <div className="card">
          <div className="card-title mb-3" style={{ color: 'var(--teal-light)' }}>Decontamination</div>
          <Num
            label="Loads per Hour (washers)"
            value={bm.decon?.loadsPerHour}
            onChange={v => set('decon', 'loadsPerHour', v)}
            unit="loads/hr"
            hint="15 loads/hr"
          />
          <Num
            label="Cycle Time"
            value={bm.decon?.cycleTime_minutes}
            onChange={v => set('decon', 'cycleTime_minutes', v)}
            unit="minutes"
            hint="45 min"
          />
          <Num
            label="Items per Hour (manual)"
            value={bm.decon?.itemsPerHourManual}
            onChange={v => set('decon', 'itemsPerHourManual', v)}
            unit="items/hr"
            hint="20 items/hr"
          />
        </div>

        {/* Assembly */}
        <div className="card">
          <div className="card-title mb-3" style={{ color: 'var(--teal-light)' }}>Assembly</div>
          <Num
            label="Trays per Hour per Person"
            value={bm.assembly?.traysPerHourPerPerson}
            onChange={v => set('assembly', 'traysPerHourPerPerson', v)}
            unit="trays/hr/person"
            hint="6 trays/hr"
          />
          <Num
            label="Inspection Time per Tray"
            value={bm.assembly?.inspectionTimePerTray_minutes}
            onChange={v => set('assembly', 'inspectionTimePerTray_minutes', v)}
            unit="minutes"
            hint="20 min"
          />
          <Num
            label="Staffing Ratio (persons per station)"
            value={bm.assembly?.staffingRatio}
            onChange={v => set('assembly', 'staffingRatio', v)}
            unit="person : station"
            hint="1:3"
          />
        </div>

        {/* Sterilization */}
        <div className="card">
          <div className="card-title mb-3" style={{ color: 'var(--teal-light)' }}>Sterilization</div>
          <Num
            label="Loads per Hour per Autoclave"
            value={bm.sterilization?.loadsPerHourPerAutoclave}
            onChange={v => set('sterilization', 'loadsPerHourPerAutoclave', v)}
            unit="loads/hr"
            hint="8 loads/hr"
          />
          <Num
            label="Cycle Time"
            value={bm.sterilization?.cycleTime_minutes}
            onChange={v => set('sterilization', 'cycleTime_minutes', v)}
            unit="minutes"
            hint="45 min"
          />
          <Num
            label="Autoclave Staffing Ratio"
            value={bm.sterilization?.staffingRatio}
            onChange={v => set('sterilization', 'staffingRatio', v)}
            unit="operator : autoclaves"
            hint="1:2"
          />
        </div>
      </div>

      {/* Cost per case */}
      <div className="card mb-4">
        <div className="card-title mb-3" style={{ color: 'var(--amber-light)' }}>Cost Per Case</div>
        <div className="form-row-3">
          <Num
            label="Labor Cost"
            value={bm.costPerCase?.labor}
            onChange={v => set('costPerCase', 'labor', v)}
            unit="$/case"
            hint="$32"
          />
          <Num
            label="Materials Cost"
            value={bm.costPerCase?.materials}
            onChange={v => set('costPerCase', 'materials', v)}
            unit="$/case"
            hint="$8"
          />
          <Num
            label="Utilities Cost"
            value={bm.costPerCase?.utilities}
            onChange={v => set('costPerCase', 'utilities', v)}
            unit="$/case"
            hint="$2"
          />
        </div>
        <div className="card card-sm mt-3 flex items-center justify-between">
          <span className="text-muted text-sm">Total Target Cost Per Case</span>
          <span className="font-bold" style={{ fontSize: 20, color: 'var(--amber-light)' }}>
            ${((bm.costPerCase?.labor || 0) + (bm.costPerCase?.materials || 0) + (bm.costPerCase?.utilities || 0)).toFixed(2)}
          </span>
        </div>
      </div>

      {/* Cycle times */}
      <div className="card">
        <div className="card-title mb-3">Overall Cycle Times</div>
        <div className="form-row">
          <Num
            label="Instrument Arrival → OR-Ready"
            value={bm.totalCycleTime_hours}
            onChange={v => onChange({ ...data, benchmarks: { ...bm, totalCycleTime_hours: v } })}
            unit="hours"
            hint="4 hours"
          />
          <Num
            label="STAT/Emergency Turnaround"
            value={bm.statCycleTime_minutes}
            onChange={v => onChange({ ...data, benchmarks: { ...bm, statCycleTime_minutes: v } })}
            unit="minutes"
            hint="45 min"
          />
        </div>
      </div>
    </div>
  );
}
